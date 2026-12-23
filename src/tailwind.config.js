module.exports = {
  content: [__dirname + '/app.jsx', __dirname + '/family.jsx', __dirname + '/next.jsx', __dirname + '/shell.html'],
  theme: {
    extend: {
      // Computer layout (toolbar and side panel): also in a pane beside a chat or a small window. The same rule as DESK in app.jsx.
      screens: { lg: { raw: '(min-width: 600px) and (min-height: 480px)' } },
      fontFamily: {
        sans: ['IBM Plex Sans', 'IBM Plex Sans Thai', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
    },
  },
};
