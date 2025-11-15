import { NextApiRequest, NextApiResponse } from "next";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await connectDB();
  const { id } = req.query;

  if (!id || typeof id !== "string") {
    return res.status(400).json({ success: false, error: "Invalid user ID" });
  }

  try {
    if (req.method === "PATCH") {
      const updates = req.body;
      // Prevent updating password directly here (optional: implement password update separately)
      delete updates.password;

      const user = await User.findByIdAndUpdate(id, updates, { new: true });
      if (!user) return res.status(404).json({ success: false, error: "User not found" });

      return res.status(200).json({ success: true, user });
    }

    if (req.method === "DELETE") {
      const user = await User.findByIdAndDelete(id);
      if (!user) return res.status(404).json({ success: false, error: "User not found" });

      return res.status(200).json({ success: true, message: "User deleted successfully" });
    }

    res.status(405).json({ success: false, error: "Method Not Allowed" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
}
