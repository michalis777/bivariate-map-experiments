const express = require('express');
const app = express();
const port = 3000;

app.use(express.json()); // JSON body parser

app.post('/data', (req, res) => {
    console.log('Received data:', req.body);
    res.status(200).send('Data received successfully');

});

app.listen(port, () => {
    console.log('Server listening at http://localhost:${port}');
});