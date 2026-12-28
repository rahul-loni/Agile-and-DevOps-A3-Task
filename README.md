Portfolio A3: Postman and APIDOC Guide
This guide assumes the Week 7 Weblinks API uses Node.js and Express, with the fields id, title, url and rating. If your code differs, adapt the route and field names.
1. Install Node.js
These commands are for Ubuntu and Debian Linux:
sudo apt update
sudo apt install nodejs npm -y
Check the versions. Node.js should be 18 or higher.
node -v
npm -v
2. Install Postman
Install Postman on Linux using Snap:
sudo apt install snapd -y
sudo snap install postman
postman
If Snap does not work, use the manual method (64-bit Intel/AMD):
sudo apt install curl -y
curl -L https://dl.pstmn.io/download/latest/linux_64 -o postman.tar.gz
sudo tar -xzf postman.tar.gz -C /opt
/opt/Postman/Postman
When Postman opens, sign in or create a free account, then create a collection named Weblinks API.
To send a request, open a new tab with +, choose the method, enter the URL and click Send. For POST and PUT, select Body, then raw, then JSON.
3. Set up the project
If you already have your Week 7 project, open its folder and run only the two install commands.
mkdir weblinks-api
cd weblinks-api
npm init -y
npm install express
npm install --save-dev apidoc
mkdir src
Create apidoc.json in the project’s main folder:
{
  "name": "Weblinks API",
  "version": "1.0.0",
  "description": "CRUD API for managing weblinks",
  "title": "Weblinks API Documentation",
  "url": "http://localhost:3000"
}
4. API code with documentation comments
Save this as src/server.js. If your Week 7 API already works, keep it and add only the comments, the two filter routes and the /docs line.
const express = require('express');
const app = express();
app.use(express.json());
app.use('/docs', express.static('apidoc'));

let links = [
  { id: 1, title: 'Google', url: 'https://www.google.com', rating: 5 },
  { id: 2, title: 'Wikipedia', url: 'https://www.wikipedia.org', rating: 4 }
];
let nextId = 3;

function isUrl(value) {
  try { new URL(value); return true; } catch { return false; }
}

function isValid({ title, url, rating }) {
  return typeof title === 'string' && title.trim() !== '' &&
    isUrl(url) && Number.isInteger(rating) && rating >= 1 && rating <= 5;
}

/**
 * @api {get} /weblinks Display all weblinks
 * @apiName GetWeblinks
 * @apiGroup Weblinks
 * @apiSuccess {Object[]} weblinks List of weblinks.
 */
app.get('/weblinks', (req, res) => res.json(links));

/**
 * @api {get} /weblinks/rating/:rating Display weblinks by rating
 * @apiName GetByRating
 * @apiGroup Weblinks
 * @apiParam {Number{1-5}} rating Rating to filter by.
 * @apiSuccess {Object[]} weblinks Weblinks with that rating.
 */
app.get('/weblinks/rating/:rating', (req, res) => {
  res.json(links.filter(l => l.rating === Number(req.params.rating)));
});

/**
 * @api {get} /weblinks/domain/com Display .com weblinks
 * @apiName GetComLinks
 * @apiGroup Weblinks
 * @apiSuccess {Object[]} weblinks Weblinks whose hostname ends in .com.
 */
app.get('/weblinks/domain/com', (req, res) => {
  res.json(links.filter(l => new URL(l.url).hostname.endsWith('.com')));
});

/**
 * @api {get} /weblinks/:id Read a specific weblink
 * @apiName GetWeblink
 * @apiGroup Weblinks
 * @apiParam {Number} id Weblink ID.
 * @apiSuccess {Number} id Weblink ID.
 * @apiSuccess {String} title Title.
 * @apiSuccess {String} url Address.
 * @apiSuccess {Number} rating Rating from 1 to 5.
 * @apiError (404) NotFound Weblink not found.
 */
app.get('/weblinks/:id', (req, res) => {
  const link = links.find(l => l.id === Number(req.params.id));
  if (!link) return res.status(404).json({ error: 'Weblink not found' });
  res.json(link);
});

/**
 * @api {post} /weblinks Create a new weblink
 * @apiName CreateWeblink
 * @apiGroup Weblinks
 * @apiBody {String} title Title.
 * @apiBody {String} url Full URL including https://
 * @apiBody {Number{1-5}} rating Rating.
 * @apiSuccess (201) {Object} weblink The created weblink.
 * @apiError (400) BadRequest Missing or invalid data.
 */
app.post('/weblinks', (req, res) => {
  const { title, url, rating } = req.body || {};
  if (!isValid({ title, url, rating }))
    return res.status(400).json({ error: 'Invalid data' });
  const link = { id: nextId++, title, url, rating };
  links.push(link);
  res.status(201).json(link);
});

/**
 * @api {put} /weblinks/:id Update an existing weblink
 * @apiName UpdateWeblink
 * @apiGroup Weblinks
 * @apiParam {Number} id Weblink ID.
 * @apiBody {String} [title] New title.
 * @apiBody {String} [url] New URL.
 * @apiBody {Number{1-5}} [rating] New rating.
 * @apiSuccess {Object} weblink The updated weblink.
 * @apiError (400) BadRequest Invalid data.
 * @apiError (404) NotFound Weblink not found.
 */
app.put('/weblinks/:id', (req, res) => {
  const link = links.find(l => l.id === Number(req.params.id));
  if (!link) return res.status(404).json({ error: 'Weblink not found' });
  const { title = link.title, url = link.url, rating = link.rating } = req.body || {};
  if (!isValid({ title, url, rating }))
    return res.status(400).json({ error: 'Invalid data' });
  Object.assign(link, { title, url, rating });
  res.json(link);
});

/**
 * @api {delete} /weblinks/:id Delete an existing weblink
 * @apiName DeleteWeblink
 * @apiGroup Weblinks
 * @apiParam {Number} id Weblink ID.
 * @apiSuccess {String} message Confirmation message.
 * @apiError (404) NotFound Weblink not found.
 */
app.delete('/weblinks/:id', (req, res) => {
  const index = links.findIndex(l => l.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ error: 'Weblink not found' });
  links.splice(index, 1);
  res.json({ message: 'Weblink deleted' });
});

app.listen(3000, () => console.log('Running on http://localhost:3000'));
5. Generate the documentation and run the API
Run these from the project’s main folder:
npx apidoc -i src -o apidoc
node src/server.js
Open http://localhost:3000/docs in your browser. You should see all seven endpoints. Keep the terminal open while using Postman.
6. Screencast order
Restart the server before recording so the new weblink gets ID 3.
Step	Action	Request (after http://localhost:3000)	What to show
1	Show all weblinks	GET /weblinks	Starting data
2	Add a weblink	POST /weblinks	201 Created
3	Show it was added	GET /weblinks	New link with ID 3
4	Show a specific weblink	GET /weblinks/3	One link only
5	Update it	PUT /weblinks/3	200 OK
6	Show it was updated	GET /weblinks/3	New values
7	Delete it	DELETE /weblinks/3	Confirmation message
8	Show it was deleted	GET /weblinks/3, then GET /weblinks	404, and link missing from list
9	Show the filters	GET /weblinks/rating/5 and /weblinks/domain/com	Filtered results
10	Show documentation	Browser /docs	Open each of the seven endpoints
POST body:
{ "title": "GitHub", "url": "https://github.com", "rating": 4 }
PUT body:
{ "title": "GitHub Home", "rating": 5 }
