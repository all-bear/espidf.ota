import express from "express";
import routes from "./routes";
import path from "path";
import { initFirmwaresFolder } from "~src/utils/ota";

const app = express();
const PORT = process.env.PORT || 3000;

app.set("views", path.join(__dirname, "./views"));
app.set("view engine", "ejs");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

routes(app);

app.listen(PORT, async () => {
  await initFirmwaresFolder();

  console.log(`Firmware server running at http://localhost:${PORT}`);
});
