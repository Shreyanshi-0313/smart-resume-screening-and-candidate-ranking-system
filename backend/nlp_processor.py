"""
Natural Language Processing (NLP) Engine
Implements Text Preprocessing, TF-IDF Vectorization, and Cosine Similarity
Academic Implementation for Resume & Job Description Analysis
"""
import re
import math
from collections import Counter

STOP_WORDS = set([
    'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are',
    'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both', 'but', 'by',
    'can', 'could', 'did', 'do', 'does', 'doing', 'down', 'during', 'each', 'few', 'for', 'from',
    'further', 'had', 'has', 'have', 'having', 'he', 'her', 'here', 'hers', 'herself', 'him', 'himself',
    'his', 'how', 'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself', 'just', 'me', 'more', 'most',
    'my', 'myself', 'no', 'nor', 'not', 'now', 'of', 'off', 'on', 'once', 'only', 'or', 'other',
    'our', 'ours', 'ourselves', 'out', 'over', 'own', 'same', 'she', 'should', 'so', 'some', 'such',
    'than', 'that', 'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'these', 'they',
    'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up', 'very', 'was', 'we', 'were',
    'what', 'when', 'where', 'which', 'while', 'who', 'whom', 'why', 'with', 'would', 'you', 'your',
    'yours', 'yourself', 'yourselves', 'working', 'experience', 'knowledge', 'responsible', 'proficient'
])

def preprocess_text(text):
    """
    Cleans raw text:
    1. Lowercase conversion
    2. Punctuation removal
    3. Tokenization
    4. Stop-word removal
    """
    if not text:
        return []
    
    # 1. Lowercase and strip punctuation
    text = text.lower()
    text = re.sub(r'[^\w\s\.\+\#\-]', ' ', text)
    tokens = text.split()
    
    # 2. Filter out stop words and single-character non-tech noise
    clean_tokens = [
        t.strip('.-_') for t in tokens 
        if t.strip('.-_') and t.strip('.-_') not in STOP_WORDS and (len(t) > 1 or t in ['c', 'r'])
    ]
    return clean_tokens

def compute_tfidf_cosine_similarity(text1, text2):
    """
    Computes Cosine Similarity between two text documents using TF-IDF representation.
    Returns: similarity_percentage (0.0 to 100.0)
    """
    tokens1 = preprocess_text(text1)
    tokens2 = preprocess_text(text2)
    
    if not tokens1 or not tokens2:
        return 0.0
    
    # Build shared vocabulary
    vocabulary = sorted(list(set(tokens1 + tokens2)))
    
    # Compute Term Frequency (TF)
    tf1 = Counter(tokens1)
    tf2 = Counter(tokens2)
    len1 = len(tokens1)
    len2 = len(tokens2)
    
    # Compute Inverse Document Frequency (IDF) with N = 2
    N = 2
    tfidf1 = {}
    tfidf2 = {}
    
    dot_product = 0.0
    sum_sq1 = 0.0
    sum_sq2 = 0.0
    
    for word in vocabulary:
        df = (1 if word in tf1 else 0) + (1 if word in tf2 else 0)
        idf = math.log((N + 1) / (df + 1)) + 1.0
        
        val1 = (tf1.get(word, 0) / len1) * idf
        val2 = (tf2.get(word, 0) / len2) * idf
        
        tfidf1[word] = val1
        tfidf2[word] = val2
        
        dot_product += (val1 * val2)
        sum_sq1 += (val1 ** 2)
        sum_sq2 += (val2 ** 2)
        
    mag1 = math.sqrt(sum_sq1)
    mag2 = math.sqrt(sum_sq2)
    
    if mag1 == 0 or mag2 == 0:
        return 0.0
    
    cosine_sim = dot_product / (mag1 * mag2)
    cosine_sim = max(0.0, min(1.0, cosine_sim))
    return round(cosine_sim * 100.0, 1)
