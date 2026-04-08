import 'dotenv/config';
import '@sapphire/plugin-logger/register';
import { WalkerClient } from './lib/WalkerClient';

const client = new WalkerClient();

const main = async () => {
  try {
    await client.login(process.env.TOKEN);
  } catch (error) {
    client.logger.fatal(error);
    client.destroy();
    process.exit(1);
  }
};

void main();
