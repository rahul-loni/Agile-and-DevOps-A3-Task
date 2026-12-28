const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();
const FILE = path.join(__dirname, '..', 'data', 'weblinks.json');

const load = () => JSON.parse(fs.readFileSync(FILE, 'utf8'));
const save = (links) => fs.writeFileSync(FILE, JSON.stringify(links, null, 2));

// Returns an error message, or null if the fields are valid.
// partial = true (update) means missing fields are allowed.
function validate(body = {}, partial = false) {
  const { title, url, description, rating } = body;
  if (!partial && (title === undefined || url === undefined || rating === undefined)) {
    return 'title, url and rating are required';
  }
  if (title !== undefined && (typeof title !== 'string' || !title.trim())) return 'title must be text';
  if (url !== undefined && !/^https?:\/\/\S+$/i.test(url)) return 'url must start with http:// or https://';
  if (description !== undefined && typeof description !== 'string') return 'description must be text';
  if (rating !== undefined && ![1, 2, 3, 4, 5].includes(Number(rating))) return 'rating must be 1 to 5';
  return null;
}

/**
 * @api {get} /weblinks Display all weblinks
 * @apiName GetWeblinks
 * @apiGroup Weblinks
 * @apiVersion 1.0.0
 *
 * @apiSuccess {Object[]} weblinks             List of weblinks.
 * @apiSuccess {Number}   weblinks.id          Unique ID.
 * @apiSuccess {String}   weblinks.title       Title.
 * @apiSuccess {String}   weblinks.url         Address.
 * @apiSuccess {String}   weblinks.description Description.
 * @apiSuccess {Number}   weblinks.rating      Rating from 1 to 5.
 *
 * @apiSuccessExample {json} Success-Response:
 *     HTTP/1.1 200 OK
 *     [{ "id": 1, "title": "Google", "url": "https://www.google.com",
 *        "description": "Search engine", "rating": 5 }]
 */
router.get('/', (req, res) => res.json(load()));

/**
 * @api {get} /weblinks/rating/:rating Display weblinks by rating
 * @apiName GetWeblinksByRating
 * @apiGroup Weblinks
 * @apiVersion 1.0.0
 *
 * @apiParam {Number{1-5}} rating Rating to match.
 *
 * @apiSuccess {Object[]} weblinks Weblinks with this rating (may be empty).
 *
 * @apiError (400) {String} error rating must be 1 to 5.
 */
router.get('/rating/:rating', (req, res) => {
  const rating = Number(req.params.rating);
  if (![1, 2, 3, 4, 5].includes(rating)) return res.status(400).json({ error: 'rating must be 1 to 5' });
  res.json(load().filter((w) => w.rating === rating));
});

/**
 * @api {get} /weblinks/dotcom Display .com weblinks
 * @apiName GetDotComWeblinks
 * @apiGroup Weblinks
 * @apiVersion 1.0.0
 *
 * @apiDescription Returns weblinks whose host name ends in .com
 *
 * @apiSuccess {Object[]} weblinks Matching weblinks (may be empty).
 */
router.get('/dotcom', (req, res) => {
  res.json(load().filter((w) => new URL(w.url).hostname.endsWith('.com')));
});

/**
 * @api {get} /weblinks/:id Read a specific weblink
 * @apiName GetWeblink
 * @apiGroup Weblinks
 * @apiVersion 1.0.0
 *
 * @apiParam {Number} id Weblink ID.
 *
 * @apiSuccess {Number} id          Unique ID.
 * @apiSuccess {String} title       Title.
 * @apiSuccess {String} url         Address.
 * @apiSuccess {String} description Description.
 * @apiSuccess {Number} rating      Rating from 1 to 5.
 *
 * @apiError (404) {String} error Weblink not found.
 */
router.get('/:id', (req, res) => {
  const link = load().find((w) => w.id === Number(req.params.id));
  if (!link) return res.status(404).json({ error: 'Weblink not found' });
  res.json(link);
});

/**
 * @api {post} /weblinks Create a new weblink
 * @apiName CreateWeblink
 * @apiGroup Weblinks
 * @apiVersion 1.0.0
 *
 * @apiBody {String}      title         Title.
 * @apiBody {String}      url           Address starting with http:// or https://
 * @apiBody {String}      [description] Description.
 * @apiBody {Number{1-5}} rating        Rating.
 *
 * @apiParamExample {json} Request-Example:
 *     { "title": "YouTube", "url": "https://www.youtube.com",
 *       "description": "Video site", "rating": 4 }
 *
 * @apiSuccess (201) {Number} id The new weblink is returned with its ID.
 *
 * @apiError (400) {String} error Missing or invalid field.
 */
router.post('/', (req, res) => {
  const error = validate(req.body);
  if (error) return res.status(400).json({ error });

  const links = load();
  const link = {
    id: links.length ? Math.max(...links.map((w) => w.id)) + 1 : 1,
    title: req.body.title,
    url: req.body.url,
    description: req.body.description || '',
    rating: Number(req.body.rating),
  };
  links.push(link);
  save(links);
  res.status(201).json(link);
});

/**
 * @api {put} /weblinks/:id Update an existing weblink
 * @apiName UpdateWeblink
 * @apiGroup Weblinks
 * @apiVersion 1.0.0
 *
 * @apiParam {Number} id Weblink ID.
 *
 * @apiBody {String}      [title]       Title.
 * @apiBody {String}      [url]         Address.
 * @apiBody {String}      [description] Description.
 * @apiBody {Number{1-5}} [rating]      Rating.
 *
 * @apiSuccess {Number} id The updated weblink is returned.
 *
 * @apiError (400) {String} error Invalid field.
 * @apiError (404) {String} error Weblink not found.
 */
router.put('/:id', (req, res) => {
  const links = load();
  const link = links.find((w) => w.id === Number(req.params.id));
  if (!link) return res.status(404).json({ error: 'Weblink not found' });

  const error = validate(req.body, true);
  if (error) return res.status(400).json({ error });

  const { title, url, description, rating } = req.body || {};
  if (title !== undefined) link.title = title;
  if (url !== undefined) link.url = url;
  if (description !== undefined) link.description = description;
  if (rating !== undefined) link.rating = Number(rating);
  save(links);
  res.json(link);
});

/**
 * @api {delete} /weblinks/:id Delete an existing weblink
 * @apiName DeleteWeblink
 * @apiGroup Weblinks
 * @apiVersion 1.0.0
 *
 * @apiParam {Number} id Weblink ID.
 *
 * @apiSuccess {String} message Confirmation message.
 *
 * @apiError (404) {String} error Weblink not found.
 */
router.delete('/:id', (req, res) => {
  const links = load();
  const remaining = links.filter((w) => w.id !== Number(req.params.id));
  if (remaining.length === links.length) return res.status(404).json({ error: 'Weblink not found' });
  save(remaining);
  res.json({ message: `Weblink ${req.params.id} deleted` });
});

module.exports = router;