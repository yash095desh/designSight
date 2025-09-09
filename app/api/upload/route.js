import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import connect from "@/lib/mongodb";
import Projects from "@/modals/Projects";
import { Image } from "@/modals/Image";

export async function POST(request) {
  try {
    await connect();

    const formData = await request.formData();
    const file = formData.get("file");
    const projectId = formData.get("projectId");
    const userId = formData.get("userId");

    if (!file || !projectId || !userId) {
      return NextResponse.json(
        { error: "File, projectId, and userId are required" },
        { status: 400 }
      );
    }

    if (!file.type.match(/^image\/(png|jpg|jpeg)$/)) {
      return NextResponse.json(
        { error: "Only PNG and JPG files are allowed" },
        { status: 400 }
      );
    }

    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File size must be less than 10MB" },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const timestamp = Date.now();
    const extension = file.name.split(".").pop();
    const filename = `${timestamp}-${Math.random().toString(36).substring(7)}.${extension}`;

    const uploadsDir = join(process.cwd(), "public", "uploads");
    await mkdir(uploadsDir, { recursive: true });

    const filePath = join(uploadsDir, filename);
    await writeFile(filePath, buffer);

    
    const imageRecord = new Image({
      projectId,
      filename,
      originalName: file.name,
      url: `/uploads/${filename}`,
      size: file.size,
      type: file.type,
      analysisStatus: "pending",
    });

    await imageRecord.save();

    
    const project = await Projects.findByIdAndUpdate(
      projectId,
      { imageId: imageRecord._id },
      { new: true }
    );

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json(imageRecord);
  } catch (error) {
    console.error("Error uploading image:", error);
    return NextResponse.json(
      { error: "Failed to upload image" },
      { status: 500 }
    );
  }
}
