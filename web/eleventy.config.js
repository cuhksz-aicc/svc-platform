export default function (eleventyConfig) {
  if (process.env.PREVIEW !== "1") {
    eleventyConfig.ignores.add("src/preview.njk");
  }

  // 现有静态资源原样发布；robots/sitemap 暂时保持静态，票 6 再改。
  eleventyConfig.addPassthroughCopy("assets");
  eleventyConfig.addPassthroughCopy("favicon.svg");
  eleventyConfig.addPassthroughCopy("robots.txt");
  eleventyConfig.addPassthroughCopy("sitemap.xml");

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
