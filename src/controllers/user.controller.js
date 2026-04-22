import * as userService from "../services/user.service.js";
import { uploadToCloudinary } from "../utils/cloudinaryHelper.js";

export const getUser = async (req, res, next) => {
  try {
    const user = await userService.getUserById(parseInt(req.params.id));
    res.status(200).json({ success: true, user });
  } catch (err) {
    next(err);
  }
};

export const searchUsers = async (req, res, next) => {
  try {
    const users = await userService.searchUsers(req.query.q);
    res.status(200).json({ success: true, users });
  } catch (err) {
    next(err);
  }
};

export const updateUser = async (req, res, next) => {
  try {
    if (req.user.id !== parseInt(req.params.id)) {
      return res
        .status(403)
        .json({ message: "You can only update your own profile." });
    }

    let profilePicture, coverPicture;

    if (req.files?.profilePicture) {
      const result = await uploadToCloudinary(
        req.files.profilePicture[0].buffer,
        "profiles",
      );
      profilePicture = result.secure_url;
    }
    if (req.files?.coverPicture) {
      const result = await uploadToCloudinary(
        req.files.coverPicture[0].buffer,
        "covers",
      );
      coverPicture = result.secure_url;
    }

    const updated = await userService.updateUser(req.user.id, {
      ...req.body,
      ...(profilePicture && { profilePicture }),
      ...(coverPicture && { coverPicture }),
    });

    res.status(200).json({ success: true, user: updated });
  } catch (err) {
    next(err);
  }
};

export const followUser = async (req, res, next) => {
  try {
    const targetId = parseInt(req.params.id);
    if (req.user.id === targetId) {
      return res.status(400).json({ message: "You cannot follow yourself." });
    }
    await userService.followUser(req.user.id, targetId);
    res.status(200).json({ success: true, message: "User followed." });
  } catch (err) {
    next(err);
  }
};

export const unfollowUser = async (req, res, next) => {
  try {
    const targetId = parseInt(req.params.id);
    await userService.unfollowUser(req.user.id, targetId);
    res.status(200).json({ success: true, message: "User unfollowed." });
  } catch (err) {
    next(err);
  }
};

export const getFollowers = async (req, res, next) => {
  try {
    const followers = await userService.getFollowers(parseInt(req.params.id));
    res.status(200).json({ success: true, followers });
  } catch (err) {
    next(err);
  }
};

export const getFollowing = async (req, res, next) => {
  try {
    const following = await userService.getFollowing(parseInt(req.params.id));
    res.status(200).json({ success: true, following });
  } catch (err) {
    next(err);
  }
};

export const getSuggestions = async (req, res, next) => {
  try {
    const users = await userService.getSuggestedUsers(req.user.id);
    res.status(200).json({ success: true, users });
  } catch (err) {
    next(err);
  }
};
