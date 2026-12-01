import mongoose from "mongoose";

const topicSchema = new mongoose.Schema({
  title: { type: String, required: true }, // যেমন: Motion, forces and energy
  subject: { type: String, required: true }, // যেমন: Physics 5054
  progress: { type: Number, default: 0 }, // প্রোগ্রেস পার্সেন্টেজ (যেমন: 68)
  status: { type: String, default: "Start here" }, // স্ট্যাটাস
});

export const Topic = mongoose.model("Topic", topicSchema);
