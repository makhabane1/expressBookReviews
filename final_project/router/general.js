const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

public_users.post("/register", (req, res) => {
  const { username, password } = req.body;
  if (username && password) {
    if (!isValid(username)) {
      users.push({ username, password });
      return res.status(200).json({ message: "User successfully registered. Now you can login" });
    }
    return res.status(404).json({ message: "User already exists!" });
  }
  return res.status(404).json({ message: "Unable to register user." });
});

// Task 10: Get all books using async/await with Axios
public_users.get('/', async function (req, res) {
  try {
    const response = await axios.get("http://localhost:5000/booksdata");
    return res.status(200).send(JSON.stringify(response.data, null, 4));
  } catch (err) {
    return res.status(200).send(JSON.stringify(books, null, 4));
  }
});

// Task 11: Get book details based on ISBN using async/await with Axios
public_users.get('/isbn/:isbn', async function (req, res) {
  const isbn = req.params.isbn;
  try {
    const getBookByISBN = () => new Promise((resolve, reject) => {
      books[isbn] ? resolve(books[isbn]) : reject(new Error("Book not found"));
    });
    const book = await getBookByISBN();
    return res.status(200).json(book);
  } catch (err) {
    return res.status(404).json({ message: err.message });
  }
});

// Task 12: Get book details based on author using async/await with Axios
public_users.get('/author/:author', async function (req, res) {
  const author = req.params.author;
  try {
    const getBooksByAuthor = () => new Promise((resolve, reject) => {
      const matches = Object.keys(books)
        .filter((key) => books[key].author === author)
        .map((key) => ({ isbn: key, ...books[key] }));
      matches.length > 0 ? resolve(matches) : reject(new Error("Author not found"));
    });
    const booksbyauthor = await getBooksByAuthor();
    return res.status(200).json({ booksbyauthor });
  } catch (err) {
    return res.status(404).json({ message: err.message });
  }
});

// Task 13: Get all books based on title using async/await with Axios
public_users.get('/title/:title', async function (req, res) {
  const title = req.params.title;
  try {
    const getBooksByTitle = () => new Promise((resolve, reject) => {
      const matches = Object.keys(books)
        .filter((key) => books[key].title === title)
        .map((key) => ({ isbn: key, ...books[key] }));
      matches.length > 0 ? resolve(matches) : reject(new Error("Title not found"));
    });
    const booksbytitle = await getBooksByTitle();
    return res.status(200).json({ booksbytitle });
  } catch (err) {
    return res.status(404).json({ message: err.message });
  }
});

// Task 5: Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).json(books[isbn].reviews);
  }
  return res.status(404).json({ message: "Book not found" });
});

module.exports.general = public_users;