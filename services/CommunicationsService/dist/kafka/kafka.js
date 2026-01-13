let isProducerConnected = false;
let isConsumerConnected = false;
export const connectProducer = async () => {
    // Placeholder: integrate real Kafka client here
    isProducerConnected = true;
    console.log("[Kafka] Producer connected (stub)");
};
export const disconnectProducer = async () => {
    isProducerConnected = false;
    console.log("[Kafka] Producer disconnected (stub)");
};
export const connectConsumer = async () => {
    // Placeholder: integrate real Kafka consumer here
    isConsumerConnected = true;
    console.log("[Kafka] Consumer connected (stub)");
};
export const disconnectConsumer = async () => {
    isConsumerConnected = false;
    console.log("[Kafka] Consumer disconnected (stub)");
};
export const sendEvent = async ({ topic, message }) => {
    if (!isProducerConnected) {
        console.warn("[Kafka] sendEvent called before producer connected; buffering not implemented. Logging only.");
    }
    console.log("[Kafka] Event", { topic, message });
};
// Removed unused default export; named exports are sufficient
