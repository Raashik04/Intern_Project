/**
 * RR Learning Platform - AI Feedback NLP Classifier Models
 */

class FeedbackNLP {
    constructor() {
        // Sentiment dictionary words
        this.positiveWords = new Set([
            'amazing', 'excellent', 'great', 'clearly', 'clear', 'satisfied', 
            'satisfying', 'outstanding', 'solid', 'fun', 'good', 'perfect', 
            'helpful', 'highly', 'happy', 'glad', 'enjoy', 'love', 'thoroughly'
        ]);

        this.negativeWords = new Set([
            'confusing', 'frustrated', 'disappointed', 'slow', 'crashes', 'poor', 
            'strict', 'boring', 'uncomfortable', 'broken', 'dense', 'difficult', 
            'unfair', 'slows', 'crash', 'bad', 'hard', 'unhappy', 'annoyed'
        ]);

        // Feedback categories keywords
        this.categoryKeywords = {
            'Teaching Quality': ['lectures', 'explains', 'teaching', 'instructor', 'teacher', 'professor', 'classes', 'explain', 'explanation', 'teaching quality'],
            'Course Content': ['content', 'concepts', 'topics', 'syllabus', 'curriculum', 'structure', 'assignments', 'exercises', 'theory', 'course content'],
            'Communication': ['email', 'emails', 'response', 'approachable', 'communication', 'rubrics', 'announcements', 'respond', 'grading'],
            'Infrastructure': ['chairs', 'classroom', 'room', 'hot', 'ac', 'canteen', 'seats', 'conditioning', 'seating', 'facilities'],
            'Laboratory Facilities': ['lab', 'labs', 'computers', 'software', 'systems', 'ram', 'recursion', 'hardware', 'crashing', 'laboratory'],
            'Learning Resources': ['library', 'books', 'notes', 'pdfs', 'resources', 'materials', 'study']
        };

        // Emotions keywords
        this.emotionKeywords = {
            'Happy': ['happy', 'fun', 'glad', 'enjoy', 'love', 'joy'],
            'Satisfied': ['satisfied', 'satisfying', 'great', 'solid', 'clear', 'outstanding', 'excellent', 'amazing', 'perfect', 'helpful'],
            'Frustrated': ['frustrated', 'annoyed', 'angry', 'slow', 'crashes', 'broken', 'uncomfortable', 'bad', 'poor'],
            'Confused': ['confused', 'confusing', 'difficult', 'dense', 'understand', 'explain', 'hard'],
            'Disappointed': ['disappointed', 'unfair', 'strict', 'unhappy', 'rubrics', 'uncomfortable']
        };
    }

    /**
     * Tokenize text into words
     */
    tokenize(text) {
        if (!text) return [];
        return text.toLowerCase()
                   .replace(/[^\w\s]/g, ' ')
                   .split(/\s+/)
                   .filter(w => w.length > 0);
    }

    /**
     * 1. Run Lexicon-based Sentiment Analysis
     */
    analyzeSentiment(text) {
        const tokens = this.tokenize(text);
        let posCount = 0;
        let negCount = 0;

        tokens.forEach(word => {
            if (this.positiveWords.has(word)) posCount++;
            if (this.negativeWords.has(word)) negCount++;
        });

        const score = posCount - negCount;
        let sentiment = 'Neutral';
        if (score > 0) sentiment = 'Positive';
        else if (score < 0) sentiment = 'Negative';

        return {
            score: score,
            sentiment: sentiment,
            posCount,
            negCount
        };
    }

    /**
     * 2. Run Category Classification
     */
    classifyCategory(text) {
        const tokens = this.tokenize(text);
        const phrase = text.toLowerCase();
        
        let bestCategory = 'Teaching Quality';
        let maxMatches = -1;

        Object.keys(this.categoryKeywords).forEach(category => {
            let matches = 0;
            
            // Check direct token matches
            tokens.forEach(word => {
                if (this.categoryKeywords[category].includes(word)) {
                    matches++;
                }
            });

            // Check phrase substrings
            this.categoryKeywords[category].forEach(keyword => {
                if (phrase.includes(keyword)) {
                    matches += 1.5;
                }
            });

            if (matches > maxMatches) {
                maxMatches = matches;
                bestCategory = category;
            }
        });

        return bestCategory;
    }

    /**
     * 3. Run Emotion Detection
     */
    detectEmotion(text, sentiment = 'Neutral') {
        const tokens = this.tokenize(text);
        const phrase = text.toLowerCase();
        
        let bestEmotion = sentiment === 'Positive' ? 'Satisfied' : (sentiment === 'Negative' ? 'Disappointed' : 'Satisfied');
        let maxMatches = 0;

        Object.keys(this.emotionKeywords).forEach(emotion => {
            let matches = 0;
            tokens.forEach(word => {
                if (this.emotionKeywords[emotion].includes(word)) {
                    matches++;
                }
            });

            this.emotionKeywords[emotion].forEach(keyword => {
                if (phrase.includes(keyword)) {
                    matches += 1.5;
                }
            });

            if (matches > maxMatches) {
                maxMatches = matches;
                bestEmotion = emotion;
            }
        });

        return bestEmotion;
    }

    /**
     * 4. Predict Student Satisfaction Score (0 to 100%)
     */
    predictSatisfaction(rating, sentimentInfo) {
        // Base score calculated from rating (1 to 5 mapping to 20% to 100%)
        let score = (rating - 1) * 20 + 20;

        // Tweak score based on text sentiment
        if (sentimentInfo.sentiment === 'Positive') {
            score += 10;
        } else if (sentimentInfo.sentiment === 'Negative') {
            score -= 15;
        }

        // Cap within 5% to 100%
        score = Math.min(100, Math.max(5, score));
        return Math.round(score);
    }
}

// Export for node or browser environment
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FeedbackNLP;
}
