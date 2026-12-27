declare module '*.png' {
  const url: string;
  export default url;
}
declare module '*.html' {
  const artwork: { css: string; body: string };
  export default artwork;
}
