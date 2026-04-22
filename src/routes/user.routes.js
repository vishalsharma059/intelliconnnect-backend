import { Router } from "express";
import * as userController from "../controllers/user.controller.js";
import authMiddleware from "../middlewares/auth.middleware.js";
import upload from "../middlewares/upload.middleware.js";

const router = Router();

router.get("/search", userController.searchUsers);
router.get("/:id", userController.getUser);
router.get("/:id/followers", userController.getFollowers);
router.get("/:id/following", userController.getFollowing);

router.use(authMiddleware);

router.put(
  "/:id",
  upload.fields([
    { name: "profilePicture", maxCount: 1 },
    { name: "coverPicture", maxCount: 1 },
  ]),
  userController.updateUser,
);

router.get("/suggestions/all", userController.getSuggestions);
router.post("/:id/follow", userController.followUser);
router.post("/:id/unfollow", userController.unfollowUser);

export default router;
