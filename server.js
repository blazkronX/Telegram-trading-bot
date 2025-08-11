const config = require("./config");
const fastify = require("./master/fastify")
const chalk = require('chalk');


const start = async () => {
  try {
    const app = await fastify()
    app.listen({ port: config.PORT });
    console.log(chalk.green('✔') + chalk.white(` Server listening on http://localhost:${config.PORT}`));
  } catch (error) {
    console.error('>> ERROR: server >> ', error);
    process.exit(1);
  }
};

start();