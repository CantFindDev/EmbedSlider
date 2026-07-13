USAGE

This slider is designed for static hosting, including Cloudflare Drop. PHP is not required.

For local testing, double-click run.bat in the project root. It opens the slider at http://localhost:8080/. Press Ctrl+C in the terminal window to stop the local server.

Edit source/resources/Core/config.json to control the slider. slideDuration and transitionDuration use milliseconds. The remaining options use true or false.

Every image file or text file is one slide. Files must start with 0_, 1_, 2_, and so on. The numeric prefix controls the slide order and the first slide starts at 0.

Example source/resources folder:
0_banner.jpg
1_youtube.txt
2_product.webp

Add every slide file to source/resources/Core/slides.json:
{
  "slides": ["0_banner.jpg", "1_youtube.txt", "2_product.webp"]
}

You do not need to edit slides.json manually. After adding or removing a slide file, double-click update.bat in the project root. It rebuilds slides.json using every supported file that begins with a numeric prefix. Run it before uploading the project to Cloudflare Drop.

For a text slide, write one complete URL in the text file. YouTube URLs are displayed as full-size embedded videos. Direct .mp4, .webm, and .ogg URLs are displayed with a video player. Other websites will display only if they allow embedding.

Example 1_youtube.txt:
https://www.youtube.com/watch?v=VIDEO_ID
