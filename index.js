import * as core from "../../../../script.js";
const { messageFormatting: coreMessageFormatting, messageEdit } = core;
import { SWIPE_DIRECTION } from "../../../constants.js";
import { createApplication } from "./src/application.js?v=4.3.3";
createApplication({
    coreMessageFormatting,
    messageEdit,
    isGenerating: core.isGenerating,
    SWIPE_DIRECTION,
}).start();
