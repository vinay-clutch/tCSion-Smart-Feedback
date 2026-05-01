const Sentiment = require('sentiment');
const sentiment = new Sentiment();

function analyzeSentiment(text) {
  const result = sentiment.analyze(text);
  let sentimentLabel;
  
  if (result.score > 0) {
    sentimentLabel = 'Positive';
  } else if (result.score < 0) {
    sentimentLabel = 'Negative';
  } else {
    sentimentLabel = 'Neutral';
  }
  
  return {
    label: sentimentLabel,
    score: result.score
  };
}

module.exports = { analyzeSentiment };
