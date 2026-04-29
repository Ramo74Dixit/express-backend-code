const cloudinary = require("cloudinary").v2; // ✅ v2 import

cloudinary.config({
    cloud_name: "dicaowsdb",
    api_key: "277851574721723",
    api_secret: "XqXC9sHGRYinDezLsqJovo2pDG0"
});

module.exports = cloudinary;