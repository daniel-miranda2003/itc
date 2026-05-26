import "dotenv/config";
import bcrypt from "bcryptjs";

async function main() {
  const password = "vs4bu3hq";
  const storedHash = "$2b$10$RxNG4pUykpXH6cqJq9/ETe.KDT.yKkGGTh18Bz44dkW8clrt1KJk.";

  const match = await bcrypt.compare(password, storedHash);
  console.log("Match result:", match);

  const manualHash = await bcrypt.hash(password, 10);
  console.log("Manual hash:", manualHash);
  const match2 = await bcrypt.compare(password, manualHash);
  console.log("Match with manual hash:", match2);
}

main().catch(console.error);
