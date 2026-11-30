const dynamic = async () => {
  try {
    const pluginName = process.argv[2];

    const plugin = await import('./plugins/' + pluginName);

    console.log(plugin.run());
  } catch (error) {
    throw new Error('Plugin is not found', error);
  }
};

await dynamic();
