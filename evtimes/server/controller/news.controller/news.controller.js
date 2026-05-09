import {
  createNews,
  getAllNews,
  getNewsBySlug,
  incrementViews,
  updateNews,
  changeNewsStatus,
  deleteNews,
  getAllNewswithFilters,
  updateNewsCoverImage,
  incrementShareRepo,
} from "@/server/repository/NewsRepository/news.repository";
import slugify from "slugify";
import News from "@/server/model/NewsModel/news.model";


export const createNewsHandler = async (data, userId, role) => {
  const { title, content, description, category } = data;

  if (!title || !content || !description || !category) {
    throw new Error("All required fields missing");
  }

 if (role === "user") {// user cant create news only admin and super admin can create news also neecd tp be merged later
    throw new Error("Not authorized to create news");
  }


  // const slug = slugify(title, { lower: true });

//To ensure unique slug generation, we will use a helper function that checks for existing slugs and appends a number if needed.
const generateUniqueSlug = async (title) => {
  let slug = slugify(title, { lower: true });

  let count = 1;

  while (await News.findOne({ slug })) {
    slug = `${slug}-${count++}`;
  }

  return slug;
};

const slug = await generateUniqueSlug(title);

  const createPayload = {
    ...data,
    slug,
    author: userId,
  };

  if (createPayload.status === "published" && !createPayload.publishedAt) {
    createPayload.publishedAt = new Date();
  }

  return await createNews(createPayload);
};

export const changeNewsStatusHandler = async (newsId, status, user) => {
  const existingNews = await News.findById(newsId);

  if (!existingNews) {
    throw new Error("News not found");
  }
   
  //  AUTH CHECK
  if (
    existingNews.author.toString() !== user.userId &&
    user.role !== "super_admin"
  ) {
    throw new Error("Not authorized to change status of this news");
  }       

  return await changeNewsStatus(existingNews._id, status);

};

export const getPublishedNewsHandler = async () => {
  return await getAllNewswithFilters({ status: "published" });
};

export const getAllNewsHandler = async () => {
  return await getAllNews();
};

export const getAllPostsHandler = async () => {
  return await getAllNews({ status: "draft" });
};

export const getSingleNewsHandler = async (slug) => {
  const news = await getNewsBySlug(slug);

  if (!news) throw new Error("News not found");

  await incrementViews(news._id);

  return news;
};
// UPDATE NEWS HANDLER
// export const updateNewsHandler = async (newsId, data, user) => {
//   const existingNews = await News.findById(newsId);// noot finding using slug finding using id

//   if (!existingNews) {
//     throw new Error("News not found");
//   }
//  console.log("User role in updateNewsHandler:", user.role); // debug

// if (user.role === "user") {// user cant update news only admin and super admin can update news also neecd tp be merged later
//     throw new Error("Not authorized to update news");
//   }

//   const isOwner = existingNews.author?.toString() === user.userId;
//   const canModerate = ["admin", "super_admin", "staff"].includes(user.role);

//   //  AUTH CHECK
//   // if (
//   //   existingNews.author.toString() !== user.userId ||  // consider whether only author can update the news or admin can also update the news if author is not updating the news then only admin can update the news and super admin can update any news
//   //   user.role === "user" 
//   // ) {
//   //   throw new Error("Not authorized to update this news");
//   // }

//   //  If title changes → update slug
//   if (data.title) {
//     data.slug = slugify(data.title, { lower: true });
//   }

//   //  If publishing → set publishedAt
//   if (data.status === "published" && !existingNews.publishedAt) {
//     data.publishedAt = new Date();

//   }

//   console.log("Data in updateNewsHandler:", data); // debug

//   //if news imageurl update then update the news with new imageurl
//   // if (data.imageUrl) {
//   //   console.log("Updating news with new imageUrl:", data.imageUrl); // debug
//   //   existingNews.imageUrl = data.imageUrl;
//   //   await existingNews.save();
//   // }

//   return await updateNews(existingNews._id, data);
// };


// UPDATE NEWS HANDLER
export const updateNewsHandler = async (newsId, data, user) => {
  const existingNews = await News.findById(newsId);// noot finding using slug finding using id

  if (!existingNews) {
    throw new Error("News not found");
  }
 console.log("User role in updateNewsHandler:", user.role); // debug

if (user.role === "user") {// user cant update news only admin and super admin can update news also neecd tp be merged later
    throw new Error("Not authorized to update news");
  }

  //  AUTH CHECK
  // if (
  //   existingNews.author.toString() !== user.userId ||  // consider whether only author can update the news or admin can also update the news if author is not updating the news then only admin can update the news and super admin can update any news
  //   user.role === "user" 
  // ) {
  //   throw new Error("Not authorized to update this news");
  // }

  //  If title changes → update slug
  if (data.title) {
    data.slug = slugify(data.title, { lower: true });
  }

  //  If publishing → set publishedAt
  if (data.status === "published" && !existingNews.publishedAt) {
    data.publishedAt = new Date();

  }

  console.log("Data in updateNewsHandler:", data); // debug

  //if news imageurl update then update the news with new imageurl
  // if (data.imageUrl) {
  //   console.log("Updating news with new imageUrl:", data.imageUrl); // debug
  //   existingNews.imageUrl = data.imageUrl;
  //   await existingNews.save();
  // }

  return await updateNews(existingNews._id, data);
};







export const deleteNewsHandler = async (newsId, user) => {
  const existingNews = await News.findById(newsId);

  if (!existingNews) {
    throw new Error("News not found");
  }

  //  AUTH CHECK
  if (
    // existingNews.author.toString() !== user.userId &&
    user.role !== "super_admin"
  ) {
    throw new Error("Not authorized to delete this news");
  }

  return await deleteNews(existingNews._id);
};


export const updateNewsCoverImageHandler = async (newsId, imageUrl, user) => {
  const existingNews = await News.findById(newsId);

  if (!existingNews) {
    throw new Error("News not found");
  }   
  //  AUTH CHECK
  if (
    // existingNews.author.toString() !== user.userId &&   
    user.role === "user"
  ) {
    throw new Error("Not authorized to update cover image of this news");
  }

  return await updateNewsCoverImage(existingNews._id, imageUrl);
};


export const shareNewsController = async (id) => {
  if (!id) {
    const error = new Error("News ID is required");
    error.status = 400;
    throw error;
  }

  const news = await incrementShareRepo(id);

  if (!news) {
    const error = new Error("News not found");
    error.status = 404;
    throw error;
  }

  return news.shares;
};