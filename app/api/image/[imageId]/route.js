import { NextResponse } from "next/server";
import connect from "@/lib/mongodb";
import { Image } from "@/modals/Image";

export async function GET(request, { params }) {
  await connect();

  // Await params before destructuring
  const { imageId } = await params;

  if (!imageId) {
    return NextResponse.json(
      { error: "Image ID is required" },
      { status: 400 }
    );
  }

  const image = await Image.findById(imageId);

  if (!image) {
    return NextResponse.json(
      { error: "Image not found" },
      { status: 404 }
    );
  }

  return NextResponse.json(image, { status: 200 });
}
