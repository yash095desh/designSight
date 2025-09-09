// app/api/users/route.ts
import { NextResponse } from 'next/server';
import connect from '@/lib/mongodb';
import User from '@/modals/User';

export async function POST(request) {
  await connect();
  const { id, name, email } = await request.json();

  if (!id || !email) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
  }

  // Check if user exists
  let user = await User.findOne({ clerkId: id });
  if (!user) {
    user = await User.create({
      clerkId: id,
      name,
      email,
    });
  }

  return NextResponse.json(user);
}
