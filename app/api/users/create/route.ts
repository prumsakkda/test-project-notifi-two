import { NextResponse } from "next/server";
import { execFile } from "child_process";
import { promisify } from "util";
import path from "path";
import { sendTelegramMessage } from "../../../../lib/telegram";

export const runtime = "nodejs"; // needed to use child_process

// const execFileAsync = promisify(execFile);

// ABSOLUTE path to your script on the server
const SCRIPT_PATH = path.join(
  "/home",
  "sakkda",
  "linux-learning",
  "Linux-management-system",
  "scripts",
  "users",
  "add_user.sh"
);

const execPromise = promisify(execFile);

export async function POST(req: Request) {
  const { username } = await req.json();

  if (!username) {
    return NextResponse.json({ message: "Invalid input" }, { status: 400 });
  }

  try {
    // Execute shell script
    // const script = `${SCRIPT_PATH} ${username} ${password}`;
    const { stdout, stderr } = await execPromise("sudo", [
      SCRIPT_PATH,
      username,
    ]);

    if (stderr) return NextResponse.json({ message: stderr });

    // Send notification
    try {
      const time = new Date().toLocaleString("en-US", { timeZone: "Asia/Phnom_Penh" });
      await sendTelegramMessage(`User @${username} has been created successfully\n at ${time}.`);
    } catch (notificationError) {
      console.error("Failed to send notification:", notificationError);
    }

    return NextResponse.json({ message: stdout || "User created" });
  } catch (error: any) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
