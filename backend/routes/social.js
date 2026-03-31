// routes/social.js
const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { getFriends, sendFriendRequest, acceptFriend, removeFriend, getPending } = require('../controllers/socialController');

router.get('/friends',              protect, getFriends);
router.post('/friends/request',     protect, sendFriendRequest);
router.get('/friends/pending',      protect, getPending);
router.patch('/friends/:id/accept', protect, acceptFriend);
router.delete('/friends/:id',       protect, removeFriend);

module.exports = router;
