import mongoose from "mongoose";




const newsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      index: true,
    },

    slug: {
      type: String,
      unique: true,
    },

    description: {
      type: String,
      required: true,
    },

    content: {
      type: String,
      required: true,
    },

    // category: {
    //   type: String,
    //   enum: ["vehicles", "charging", "policies", "battery_tech", "startups","market"],
    //   required: true,
    // },
    category:[ {
      _id:{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,},
       name: {
      type: String,
      required: true,
    },
    },
  ],

    tags: [String],

    image: String,

    author: {
      _id:{type: mongoose.Schema.Types.ObjectId,
      ref: "User",},
      authorname:{
        type: String,
       
        required: true,
      }
    },

    status: {
      type: String,
      enum: ["draft", "published", "rejected"],
      default: "draft",
    },

    views: {
      type: Number,
      default: 0,
    },

    // likes: [
    //   {
    //     type: mongoose.Schema.Types.ObjectId,
    //     ref: "User",
    //   },
    // ],
     likecount:{
      type: Number,
      default: 0,
     },
    commentsCount: {
      type: Number,
      default: 0,
    },
    shares:{
      type: Number,
      default: 0,
    },

    publishedAt: Date,
  },
  { timestamps: true }
);


newsSchema.index({ status: 1, createdAt: -1 });

const News =
  mongoose.models.News || mongoose.model("News", newsSchema);

export default News;



