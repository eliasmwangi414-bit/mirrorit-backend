// routes/users.js
const express = require('express');
const {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  addToWishlist,
  removeFromWishlist,
  getWishlist
} = require('../controllers/usercontroller');

const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(authorize('admin'), getUsers);

router.route('/wishlist')
  .get(getWishlist)
  .post(addToWishlist);

router.route('/wishlist/:productId')
  .delete(removeFromWishlist);

router.route('/:id')
  .get(authorize('admin'), getUser)
  .put(authorize('admin'), updateUser)
  .delete(authorize('admin'), deleteUser);

module.exports = router;