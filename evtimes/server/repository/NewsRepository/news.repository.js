import News from "@/server/model/NewsModel/news.model";
import User from "@/server/model/UserModel/user.model"



// CREATE
export const createNews = async (data) => {
  console.log("Creating news with data:", data); // debug
  const id = data.author; // Assuming data.author is the userId string
  const user = await User.findById(id).select("name");

  if (!user) {
    const error = new Error("Author not found");
    error.status = 404;
    throw error;
  }

  return await News.create({
    ...data,
    author: {
      _id: data.author,        // ✅ userId string directly as _id
      authorname: user.name, // ✅ fetched from DB
    },
  });
};

// GET ALL (with filters)
export const getAllNewswithFilters = async (filter = {}, options = {}) => {
  // return await News.find(filter)
  //   .populate("author", "username email")
  //   .sort({ createdAt: -1 });
const page = options.page || 1;
  const limit = options.limit || 10;

  return await News.find(filter)
  .select("title slug description image createdAt author")
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean()
    // .populate("author", "username");

};

export const getAllNews = async (filter = {}) => {
  return await News.find(filter)
    .populate("author", "username email")
    .sort({ createdAt: -1 });
};


// GET BY SLUG
export const getNewsBySlug = async (slug) => {
  return await News.findOne({ slug })
    .populate("author", "name email profileImage");
};

// UPDATE
// export const updateNews = async (id, data) => {
//   return await News.findByIdAndUpdate(id, data, { new: true });
// };

//  UPDATE NEWS
export const updateNews = async (id, data) => {
  return await News.findByIdAndUpdate(id, data, {
    returnDocument: "after",
    runValidators: true,// running validators true to ensure data integrity
  });
};

// DELETE
export const deleteNews = async (newsId) => {
  return await News.findByIdAndDelete(newsId);
};

// INCREMENT VIEWS
export const incrementViews = async (id) => {
  return await News.findByIdAndUpdate(
    id,
    { $inc: { views: 1 } },
    { returnDocument: "after" }
  );
};

// LIKE / UNLIKE
export const toggleLike = async (newsId, userId) => {
  const news = await News.findById(newsId);

  const alreadyLiked = news.likes.includes(userId);

  if (alreadyLiked) {
    news.likes.pull(userId);
  } else {
    news.likes.push(userId);
  }

  return await news.save();
};


export const changeNewsStatus = async (newsId, status) => {
  const existingNews = await News.findById(newsId);

  if (!existingNews) {
    throw new Error("News not found");
  }

  existingNews.status = status;
  return await existingNews.save();
};

//Increament comment count
export const incrementCommentCount = async (newsId) => {
  return await News.findByIdAndUpdate(  newsId,
    { $inc: { commentsCount: 1 } },
    { returnDocument: "after" }
  );
}

//Decreament comment count
export const decrementCommentCount = async (newsId) => {
  return await News.findByIdAndUpdate(  newsId,
    { $inc: { commentsCount: -1 } },
    { returnDocument: "after" }
  );
}

export const updateNewsCoverImage = async (newsId, imageUrl) => {
  return await News.findByIdAndUpdate(
    newsId,
    { image: imageUrl },
    { returnDocument: "after" }
  );
}


export const incrementShareRepo = async (id) => {
  return await News.findByIdAndUpdate(
    id,
    { $inc: { shares: 1 } },
    { returnDocument: "after" }
  );
};
