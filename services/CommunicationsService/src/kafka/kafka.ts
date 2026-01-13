type KafkaEvent = {
  topic: string;
  message: Record<string, unknown>;
};

let isProducerConnected = false;
let isConsumerConnected = false;
const eventBuffer: KafkaEvent[] = [];

export const connectProducer = async (): Promise<void> => {
  // Placeholder: integrate real Kafka client here
  isProducerConnected = true;
  console.log("[Kafka] Producer connected (stub)");

  // Flush buffered events
  if (eventBuffer.length > 0) {
    console.log(`[Kafka] Flushing ${eventBuffer.length} buffered event(s)`);
    for (const evt of eventBuffer.splice(0)) {
      // In a real client, this would be an async send to Kafka
      console.log("[Kafka] Event (flushed)", { topic: evt.topic, message: evt.message });
    }
  }
};

export const disconnectProducer = async (): Promise<void> => {
  isProducerConnected = false;
  console.log("[Kafka] Producer disconnected (stub)");
};

export const connectConsumer = async (): Promise<void> => {
  // Placeholder: integrate real Kafka consumer here
  isConsumerConnected = true;
  console.log("[Kafka] Consumer connected (stub)");
};

export const disconnectConsumer = async (): Promise<void> => {
  isConsumerConnected = false;
  console.log("[Kafka] Consumer disconnected (stub)");
};

export const sendEvent = async ({ topic, message }: KafkaEvent): Promise<void> => {
  if (!isProducerConnected) {
    console.warn("[Kafka] sendEvent called before producer connected; buffering event.");
    eventBuffer.push({ topic, message });
    return;
  }
  console.log("[Kafka] Event", { topic, message });
};

// Removed unused default export; named exports are sufficient


