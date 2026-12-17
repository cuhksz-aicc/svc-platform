export default function (eleventyConfig) {
  if (process.env.PREVIEW !== "1") {
    eleventyConfig.ignores.add("src/preview.njk");
  }

  // 静态资源原样发布；sitemap 由 src/sitemap.njk 在构建时生成。
  eleventyConfig.addPassthroughCopy("assets");
  eleventyConfig.addPassthroughCopy("favicon.png");
  eleventyConfig.addPassthroughCopy("apple-touch-icon.png");
  eleventyConfig.addPassthroughCopy("robots.txt");

  return {
    dir: {
      input: "src",
      includes: "_includes",
      layouts: "_includes",
      output: "_site",
    },
    templateFormats: ["njk", "md"],
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
