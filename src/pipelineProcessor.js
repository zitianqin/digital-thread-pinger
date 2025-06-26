const Groq = require("groq-sdk");
const path = require("node:path");
const { getData, setData } = require(path.join(__dirname, "dataStore.js"));

// Initialize Groq client
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// Add an array of 200 nouns for joke topics
const jokeNouns = [
  "apple",
  "banana",
  "car",
  "dog",
  "cat",
  "book",
  "shoe",
  "tree",
  "cloud",
  "robot",
  "pizza",
  "guitar",
  "bicycle",
  "pencil",
  "hat",
  "train",
  "phone",
  "cookie",
  "chair",
  "lamp",
  "fish",
  "camera",
  "rocket",
  "turtle",
  "spoon",
  "pillow",
  "drum",
  "mouse",
  "star",
  "balloon",
  "umbrella",
  "clock",
  "frog",
  "candle",
  "socks",
  "panda",
  "cup",
  "moon",
  "shark",
  "piano",
  "truck",
  "leaf",
  "shirt",
  "lion",
  "egg",
  "boat",
  "ring",
  "carrot",
  "dolphin",
  "glove",
  "kite",
  "monkey",
  "peach",
  "quilt",
  "rose",
  "sock",
  "tiger",
  "vase",
  "whale",
  "yarn",
  "zebra",
  "anchor",
  "beach",
  "castle",
  "diamond",
  "eagle",
  "feather",
  "grape",
  "hammer",
  "island",
  "jacket",
  "kangaroo",
  "ladder",
  "magnet",
  "nest",
  "otter",
  "parrot",
  "quokka",
  "rainbow",
  "scarf",
  "teapot",
  "violin",
  "window",
  "xylophone",
  "yogurt",
  "zeppelin",
  "ant",
  "bread",
  "cactus",
  "desk",
  "envelope",
  "fan",
  "goat",
  "honey",
  "ice",
  "jelly",
  "koala",
  "lizard",
  "mango",
  "noodle",
  "owl",
  "penguin",
  "quiver",
  "raccoon",
  "seal",
  "toothbrush",
  "vulture",
  "wolf",
  "yak",
  "zipper",
  "acorn",
  "bottle",
  "crayon",
  "duck",
  "elbow",
  "flag",
  "grill",
  "hose",
  "igloo",
  "jeans",
  "kettle",
  "lamb",
  "mushroom",
  "needle",
  "orange",
  "peanut",
  "quartz",
  "ribbon",
  "swan",
  "taco",
  "vine",
  "wagon",
  "worm",
  "yacht",
  "zucchini",
  "apron",
  "bat",
  "coin",
  "donut",
  "engine",
  "fork",
  "giraffe",
  "helmet",
  "ink",
  "jungle",
  "key",
  "lawn",
  "mirror",
  "napkin",
  "ostrich",
  "plum",
  "quiche",
  "rake",
  "scooter",
  "tent",
  "vampire",
  "wheel",
  "yeti",
  "zipline",
  "arch",
  "broom",
  "clown",
  "daisy",
  "eel",
  "fence",
  "gravy",
  "harp",
  "ivy",
  "jewel",
  "kite",
  "lighthouse",
  "mittens",
  "noodle",
  "otter",
  "pencil",
  "quokka",
  "raccoon",
  "suitcase",
  "toaster",
  "vase",
  "waffle",
  "yolk",
  "zeppelin",
];

/**
 * Extracts dates and a dad joke from a message using Groq's Llama Scout model
 * @param {string} messageContent - The content of the message to analyze
 * @returns {Promise<Array<{Date: string, joke?: string}>>} - Array of dates and optional jokes
 */
async function extractDatesFromMessage(messageContent) {
  try {
    // Pick a random noun for this extraction
    const noun = jokeNouns[Math.floor(Math.random() * jokeNouns.length)];
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are a date extraction assistant. Extract all dates from the given message and return them in this exact JSON format: {"Dates": [{"Date": "DD/MM/YYYY", "joke": "dad joke here"}]}. If a year is not specified, assume 2025. Always return a JSON object with a 'Dates' key containing an array, even if there is only one date. For each date, generate a different, unique random dad joke about '${noun}(s)'. Only return valid JSON, no other text.`,
        },
        {
          role: "user",
          content: `Extract all dates from this message: ${messageContent}`,
        },
      ],
      model: "meta-llama/llama-4-maverick-17b-128e-instruct",
      response_format: { type: "json_object" },
      temperature: 0.5,
    });

    const response = completion.choices[0]?.message?.content;
    console.log("Raw LLM output:", response);
    if (!response) {
      console.error("No response from Groq API");
      return [];
    }

    let parsed;
    try {
      parsed = JSON.parse(response);
    } catch (e) {
      console.error("Failed to parse LLM response as JSON:", response);
      return [];
    }

    let dateArray = [];
    if (Array.isArray(parsed.Dates)) {
      dateArray = parsed.Dates;
    } else if (parsed.Date) {
      dateArray = [parsed];
    } else if (Array.isArray(parsed)) {
      dateArray = parsed;
    } else if (parsed.dates && Array.isArray(parsed.dates)) {
      dateArray = parsed.dates;
    }
    // Filter out any invalid date objects
    dateArray = dateArray.filter((obj) => obj && obj.Date);
    return dateArray;
  } catch (error) {
    console.error("Error extracting dates from message:", error);
    return [];
  }
}

/**
 * Converts DD/MM/YYYY date string to Unix timestamp
 * @param {string} dateStr - Date in DD/MM/YYYY format
 * @returns {number} - Unix timestamp
 */
function dateStringToUnix(dateStr) {
  const [day, month, year] = dateStr.split("/").map(Number);
  // Set time to 10:00 AM
  const date = new Date(year, month - 1, day, 10, 0, 0, 0);
  return Math.floor(date.getTime() / 1000);
}

/**
 * Converts Unix timestamp to DD/MM/YYYY format
 * @param {number} unixTime - Unix timestamp
 * @returns {string} - Date in DD/MM/YYYY format
 */
function unixToDateString(unixTime) {
  const date = new Date(unixTime * 1000);
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Processes all threads in the pipeline channel
 * @param {Client} client - Discord client instance
 */
async function processPipelineThreads(client) {
  try {
    const pipelineChannelId = process.env.PIPELINE_CHANNEL_ID;
    if (!pipelineChannelId) {
      console.error("PIPELINE_CHANNEL_ID not set in environment variables");
      return;
    }

    const channel = await client.channels.fetch(pipelineChannelId);
    if (!channel) {
      console.error(`Could not fetch channel with ID: ${pipelineChannelId}`);
      return;
    }

    // Fetch all threads in the channel
    const threads = await channel.threads.fetchActive();
    const archivedThreads = await channel.threads.fetchArchived();
    const allThreads = [
      ...threads.threads.values(),
      ...archivedThreads.threads.values(),
    ];

    console.log(`Found ${allThreads.length} threads in pipeline channel`);

    const data = getData();
    const processedThreadIds = data.processedThreadIds || [];
    const currentTime = Math.floor(Date.now() / 1000);

    for (const thread of allThreads) {
      // Skip if already processed
      if (processedThreadIds.includes(thread.id)) {
        continue;
      }

      // Skip if a scheduled ping for this thread and date already exists
      const scheduledReminders = data.reminders.filter(
        (r) => r.id && r.id.startsWith(`pipeline_${thread.id}_`)
      );
      if (scheduledReminders.length > 0) {
        continue;
      }

      try {
        // Fetch the starter message of the thread
        const starterMessage = await thread.fetchStarterMessage();
        if (!starterMessage) {
          console.log(`No starter message found for thread: ${thread.id}`);
          continue;
        }

        console.log(
          `Starter message for thread ${thread.id}:`,
          starterMessage.content
        );

        // Preprocess: extract only the text after the colon on lines containing 'Launch'
        const launchLines = starterMessage.content
          .split("\n")
          .filter(
            (line) =>
              line.toLowerCase().includes("launch") && line.includes(":")
          )
          .map((line) => line.split(":").slice(1).join(":").trim());
        const llmInput = launchLines.join("\n");
        console.log(`LLM input for thread ${thread.id}:`, llmInput);

        // Extract dates from the preprocessed message content
        const dates = await extractDatesFromMessage(llmInput);
        console.log(
          `Extracted ${dates.length} dates from thread ${thread.id}:`,
          dates
        );

        let scheduledAnyPing = false;
        let shouldMarkAsProcessed = false;
        let skippedAllDueToMonth = dates.length > 0;

        for (const dateObj of dates) {
          const dateStr = dateObj.Date;
          if (!dateStr) continue;

          // Parse the month and skip if May or before, or November or December
          const [day, month, year] = dateStr.split("/").map(Number);
          if (month <= 5 || month === 11 || month === 12) {
            console.log(
              `Skipping scheduling for date ${dateStr} (month filter)`
            );
            continue;
          }

          skippedAllDueToMonth = false;

          const eventUnixTime = dateStringToUnix(dateStr);
          const pingUnixTime = eventUnixTime + 86400; // 1 day after the event

          // If the ping date is more than 1 day in the past, mark as processed
          if (pingUnixTime < currentTime - 86400) {
            shouldMarkAsProcessed = true;
            continue;
          }

          // Schedule ping to Digital Director, include joke if present
          const joke = dateObj.joke || dateObj.Joke;
          const pingMessage = `<@&1289590871364210755>\n${joke ? joke : ""}`;

          const newItem = {
            id: `pipeline_${thread.id}_${dateStr}`,
            channel: thread,
            user: { id: "pipeline-bot" },
            reminder: pingMessage,
            unixReminderTime: pingUnixTime,
            attachments: [],
            anonymous: false,
            isPipelinePing: true,
            joke: joke,
          };

          // Only add if not already present (avoid duplicates in this run)
          if (!data.reminders.some((r) => r.id === newItem.id)) {
            // Insert the ping into the reminders array in chronological order
            let index = 0;
            while (
              index < data.reminders.length &&
              data.reminders[index].unixReminderTime <= newItem.unixReminderTime
            ) {
              index++;
            }
            data.reminders.splice(index, 0, newItem);
            scheduledAnyPing = true;
            console.log(
              `Scheduled ping for thread ${thread.id} on ${unixToDateString(
                pingUnixTime
              )}`
            );
          }
        }

        // Mark thread as processed if any ping was scheduled, or if shouldMarkAsProcessed, or if no valid dates found, or if all dates were skipped due to month filter
        // Allow pings up to 4 days after the event date
        const allPingDates = dates
          .map((dateObj) => {
            const dateStr = dateObj.Date;
            if (!dateStr) return null;
            return dateStringToUnix(dateStr) + 86400; // 1 day after
          })
          .filter(Boolean);
        const now = Math.floor(Date.now() / 1000);
        const allTooOld =
          allPingDates.length > 0 &&
          allPingDates.every((pingUnixTime) => now > pingUnixTime + 3 * 86400); // 4 days after event
        if (
          scheduledAnyPing ||
          shouldMarkAsProcessed ||
          dates.length === 0 ||
          allTooOld ||
          skippedAllDueToMonth
        ) {
          processedThreadIds.push(thread.id);
          console.log(`Marked thread ${thread.id} as processed`);
        }
      } catch (error) {
        if (error.code === 10008) {
          console.warn(
            `Starter message for thread ${thread.id} was deleted. Skipping.`
          );
        } else {
          console.error(`Error processing thread ${thread.id}:`, error);
        }
      }
    }

    // Save the updated data
    data.processedThreadIds = processedThreadIds;

    // Purge duplicates and reminders for processed threads from scheduled messages
    const seenIds = new Set();
    data.reminders = data.reminders.filter((reminder) => {
      // Remove if the thread is processed (but only if not just added in this run)
      if (
        reminder.id &&
        reminder.id.startsWith("pipeline_") &&
        processedThreadIds.includes(reminder.id.split("_")[1]) &&
        !allThreads.some((t) => t.id === reminder.id.split("_")[1]) // Only purge if not in current scan
      ) {
        return false;
      }
      // Remove duplicates (keep first occurrence)
      if (reminder.id && seenIds.has(reminder.id)) {
        return false;
      }
      if (reminder.id) {
        seenIds.add(reminder.id);
      }
      return true;
    });

    setData(data);

    console.log(
      `Pipeline processing complete. Processed ${allThreads.length} threads.`
    );
  } catch (error) {
    console.error("Error in processPipelineThreads:", error);
  }
}

/**
 * Starts the pipeline processing scheduler (runs every 12 hours)
 * @param {Client} client - Discord client instance
 */
function startPipelineScheduler(client) {
  // Run immediately on startup
  processPipelineThreads(client);

  // Then run every 12 hours (43200000 milliseconds)
  setInterval(() => {
    processPipelineThreads(client);
  }, 43200000);

  console.log("Pipeline scheduler started - will run every 12 hours");
}

module.exports = {
  processPipelineThreads,
  startPipelineScheduler,
  extractDatesFromMessage,
};
