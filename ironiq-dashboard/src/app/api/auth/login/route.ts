import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    // Check if user submitted any username and password (stateless pass-through)
    if (email && password) {
      return NextResponse.json({
        token: "agrigraph_jwt_stateless_" + crypto.randomUUID(),
        message: "Login successful",
        role: "USER",
        email: email
      });
    }

    return NextResponse.json(
      { error: "Invalid email or password" }, 
      { status: 401 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "Internal server error" }, 
      { status: 500 }
    );
  }
}
