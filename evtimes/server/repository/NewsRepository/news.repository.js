import News from "@/server/model/NewsModel/news.model";

// CREATE
export const createNews = async (data) => {
  console.log("Creating news with data:", data);

  const authorId =
    typeof data.author === "object" ? data.author?._id : data.author;

  return await News.create({
    ...data,
    author: {
      _id: authorId,
      authorname: data.authorname || "Admin",
    },
  });
};

// GET ALL (with filters)
export const getAllNewswithFilters = async (filter = {}, options = {}) => {
  const page = options.page || 1;
  const limit = options.limit || 10;

  return await News.find(filter)
    .select("title slug description image createdAt author category publishedAt status")
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();
};

export const getAllNews = async (filter = {}) => {
  return await News.find(filter)
    .sort({ createdAt: -1 })
    .lean();
};

// GET BY SLUG
export const getNewsBySlug = async (slug) => {
  return await News.findOne({ slug }).lean();
};

// UPDATE NEWS
export const updateNews = async (id, data) => {
  return await News.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  }).lean();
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
    { new: true }
  ).lean();
};

// LIKE / UNLIKE
export const toggleLike = async (newsId, userId) => {
  const news = await News.findById(newsId);

  if (!news) {
    throw new Error("News not found");
  }

  if (!news.likes) {
    news.likes = [];
  }

  const alreadyLiked = news.likes.some(
    (id) => id.toString() === userId.toString()
  );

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

  if (status === "published" && !existingNews.publishedAt) {
    existingNews.publishedAt = new Date();
  }

  return await existingNews.save();
};

// Increment comment count
export const incrementCommentCount = async (newsId) => {
  return await News.findByIdAndUpdate(
    newsId,
    { $inc: { commentsCount: 1 } },
    { new: true }
  ).lean();
};

// Decrement comment count
export const decrementCommentCount = async (newsId) => {
  return await News.findByIdAndUpdate(
    newsId,
    { $inc: { commentsCount: -1 } },
    { new: true }
  ).lean();
};

export const updateNewsCoverImage = async (newsId, imageUrl) => {
  return await News.findByIdAndUpdate(
    newsId,
    { image: imageUrl },
    { new: true }
  ).lean();
};

export const incrementShareRepo = async (id) => {
  return await News.findByIdAndUpdate(
    id,
    { $inc: { shares: 1 } },
    { new: true }
  ).lean();
};