import User from "@/server/model/UserModel/user.model";
import News from "@/server/model/NewsModel/news.model";
import mongoose from "mongoose";
export const createUser = async (data) => {
  return await User.create(data);
};

export const getAllUsers = async () => {
  return await User.find().select("-password"); // excluding password
};

export const findUserByEmail = async (email) => {
  return await User.findOne({ email });
};

export const findUserByName = async (name) => {
  return await  User.findOne({  name });
}

export const findUserById = async (userId) => {
  return await User.findById(userId);
};


export const findUserWithPassword = async (email) => {
  return await User.findOne({ email }).select("+password");
};

export const updateLastLogin = async (id) => {
  return await User.findByIdAndUpdate(id, {
    lastLogin: new Date(),
  });
};

export const addLikedNews = async (userId, newsId) => {
  const user = await User.findById(userId).select("likedNews");

  if (!user) {
    throw new Error("User not found");
  }

  const alreadyLiked = user.likedNews.some((id) => id.toString() === newsId);

  if (alreadyLiked) {
    await User.findByIdAndUpdate(userId, { $pull: { likedNews: newsId } });
    await News.findByIdAndUpdate(newsId, { $pull: { likes: userId } });
    return { liked: false };
  }

  await User.findByIdAndUpdate(userId, { $addToSet: { likedNews: newsId } });
  await News.findByIdAndUpdate(newsId, { $addToSet: { likes: userId } });
  return { liked: true };
};

export const addBookmark = async (userId, newsId) => {
  const user = await User.findById(userId).select("bookmarks");

  if (!user) {
    throw new Error("User not found");
  }

  const alreadyBookmarked = user.bookmarks.some((id) => id.toString() === newsId);

  if (alreadyBookmarked) {
    await User.findByIdAndUpdate(userId, { $pull: { bookmarks: newsId } });
    return { bookmarked: false };
  }

  await User.findByIdAndUpdate(userId, { $addToSet: { bookmarks: newsId } });
  return { bookmarked: true };
};

export const getLikedNewsByUser = async (userId) => {
  const user = await User.findById(userId)
    .select("likedNews")
    .populate({
      path: "likedNews",
      select: "title slug description category image author views commentsCount publishedAt createdAt",
      populate: { path: "author", select: "name email" },
    });

  if (!user) {
    throw new Error("User not found");
  }

  return user.likedNews;
};

export const getUserLikeStatus = async (userId, newsId) => {
  const user = await User.findById(userId).select("likedNews");

  if (!user) {
    throw new Error("User not found");
  }

  return {
    liked: user.likedNews.some((id) => id.toString() === newsId),
  };
};

// Update user by ID
export const updateById = async (userId, updateData) => {
  try {
    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new Error("Invalid user ID");
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      
      {
        returnDocument: "after",    // return the updated document
        // new: true,          // return updated doc
        runValidators: true // apply schema validation
      }
      
    );
    // console.log("Update Data:", updateData);  Debug log for update data
    // console.log("Updated User:", updatedUser); Debug log for updated user

    if (!updatedUser) {
      throw new Error("User not found");
    }

    return updatedUser;

  } catch (error) {
    throw new Error(error.message);
  }
};

export const updatestatusById = async (userId, updateData) => {
  try {
    // Validate ObjectId
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new Error("Invalid user ID");
    }
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set  
      : updateData }, 
      {
        returnDocument: "after",    // return the updated document
        runValidators: true // apply schema validation
      }
    ); 
    if (!updatedUser) {

      throw new Error("User not found");
    }
    //console.log("Updated User Status:", updatedUser); // Debug log for updated user status
    //console.log("Update Data for Status:", updateData); // Debug log for update data for status
    //console.log("User ID for Status Update:", userId); // Debug log for user ID for status update
    return updatedUser;

  } catch (error) {
    throw new Error(error.message);
  } };

export const updateRoleById = async (userId, updateData) => {
  try {
    // Validate ObjectId  
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new Error("Invalid user ID");
    }
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      {
        returnDocument: "after",    // return the updated document
        runValidators: true // apply schema validation
      }
    );  
    if (!updatedUser) {
      throw new Error("User not found");
    }
    
     //console.log("Updated User Role:", updatedUser); // Debug log for updated user role
    // console.log("Update Data for Role:", updateData); // Debug log for update data for role
    // console.log("User ID for Role Update:", userId); // Debug log for user ID for role update
    return updatedUser;
  } catch (error) {
    throw new Error(error.message);
  } 
 
};

export const deleteById = async (userId) => {
  try {
    // Validate ObjectId  
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      throw new Error("Invalid user ID");
    }
    const deletedUser = await User.findByIdAndDelete(userId);
    if (!deletedUser) {
      throw new Error("User not found");
    }
    return deletedUser;
  } catch (error) {
    throw new Error(error.message);
  }
};
