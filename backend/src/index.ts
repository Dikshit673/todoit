import { PORT, server } from './app.js';

server.listen(PORT, () => {
  console.log(`Server running at \x1b[4;34mhttp://localhost:${PORT}\x1b[0m`);
});

