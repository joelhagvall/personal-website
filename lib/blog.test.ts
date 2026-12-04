import { getPostBySlug, parseFrontmatter } from "./blog";

describe("blog security invariants", () => {
  it("rejects gray-matter JavaScript frontmatter execution", () => {
    const jsFrontmatter = "---js\n{ title: 'pwned' }\n---\nhello";
    const javascriptFrontmatter = "---javascript\n{ title: 'pwned' }\n---\nhello";

    expect(() => parseFrontmatter(jsFrontmatter)).toThrow(/disabled/i);
    expect(() => parseFrontmatter(javascriptFrontmatter)).toThrow(/disabled/i);
  });

  it("rejects path traversal and invalid slugs in getPostBySlug", () => {
    for (const badSlug of [
      "../package",
      "../../etc/passwd",
      "nested/slug",
      "..\\package",
      "%2e%2e/package",
      "",
      ".hidden",
    ]) {
      expect(getPostBySlug(badSlug)).toBeNull();
    }
  });
});
