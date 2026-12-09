// jsdom lacks a few things Node has; React Router needs TextEncoder.
const { TextEncoder, TextDecoder } = require('util');
Object.assign(global, { TextEncoder, TextDecoder });
