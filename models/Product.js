const mongoose = require("mongoose")
import { AutoIncrementID } from '@typegoose/auto-increment';


const productSchema = new mongoose.Schema({
   name: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  manual: {
    type: Buffer, // Binary data field for the PDF manual
    required: false,
  },
  manualFileName: {
    type: String, // To store the original file name
    required: false,
  },
  _id: {
    type: Number, required: true, unique: true
  }

})