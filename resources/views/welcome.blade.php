<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="ie=edge">
    <title>Inspiring Quotes</title>
    <style>
        body {
            margin: 0;
            height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background: white;
            font-family: 'Arial', sans-serif;
        }
        .quote-container {
            text-align: center;
            padding: 2rem;
            max-width: 800px;
        }
        .quote {
            font-size: 2rem;
            opacity: 0;
            transform: translateY(20px);
            animation: fadeInUp 1s ease forwards;
        }
        .author {
            font-size: 1.2rem;
            margin-top: 1rem;
            color: #666;
            opacity: 0;
            transform: translateY(20px);
            animation: fadeInUp 1s ease 0.5s forwards;
        }
        @keyframes fadeInUp {
            to {
                opacity: 1;
                transform: translateY(0);
            }
        }
    </style>
</head>
<body>
    <div class="quote-container">
        <div class="quote" id="quote"></div>
        <div class="author" id="author"></div>
    </div>

    <script>
        const quotes = [
            { text: "Be the change you wish to see in the world.", author: "Mahatma Gandhi" },
            { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
            { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
            { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
            { text: "Everything you've ever wanted is on the other side of fear.", author: "George Addair" },
            { text: "Life is what happens when you're busy making other plans.", author: "John Lennon" },
            { text: "The greatest glory in living lies not in never falling, but in rising every time we fall.", author: "Nelson Mandela" },
            { text: "The way to get started is to quit talking and begin doing.", author: "Walt Disney" },
            { text: "Your time is limited, don't waste it living someone else's life.", author: "Steve Jobs" },
            { text: "If life were predictable it would cease to be life, and be without flavor.", author: "Eleanor Roosevelt" },
            { text: "Spread love everywhere you go. Let no one ever come to you without leaving happier.", author: "Mother Teresa" },
            { text: "When you reach the end of your rope, tie a knot in it and hang on.", author: "Franklin D. Roosevelt" },
            { text: "Always remember that you are absolutely unique. Just like everyone else.", author: "Margaret Mead" },
            { text: "Don't judge each day by the harvest you reap but by the seeds that you plant.", author: "Robert Louis Stevenson" },
            { text: "Tell me and I forget. Teach me and I remember. Involve me and I learn.", author: "Benjamin Franklin" },
            { text: "The best and most beautiful things in the world cannot be seen or even touched.", author: "Helen Keller" },
            { text: "It is during our darkest moments that we must focus to see the light.", author: "Aristotle" },
            { text: "Whoever is happy will make others happy too.", author: "Anne Frank" },
            { text: "Do not go where the path may lead, go instead where there is no path and leave a trail.", author: "Ralph Waldo Emerson" },
            { text: "You will face many defeats in life, but never let yourself be defeated.", author: "Maya Angelou" },
            { text: "The purpose of our lives is to be happy.", author: "Dalai Lama" },
            { text: "Life is either a daring adventure or nothing at all.", author: "Helen Keller" },
            { text: "You only live once, but if you do it right, once is enough.", author: "Mae West" },
            { text: "Never let the fear of striking out keep you from playing the game.", author: "Babe Ruth" },
            { text: "Life is really simple, but we insist on making it complicated.", author: "Confucius" }
        ];

        function updateQuote() {
            const quoteElement = document.getElementById('quote');
            const authorElement = document.getElementById('author');
            const randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
            
            quoteElement.style.opacity = '0';
            authorElement.style.opacity = '0';
            
            setTimeout(() => {
                quoteElement.textContent = `"${randomQuote.text}"`;
                authorElement.textContent = `- ${randomQuote.author}`;
                
                quoteElement.style.animation = 'none';
                authorElement.style.animation = 'none';
                
                void quoteElement.offsetWidth;
                void authorElement.offsetWidth;
                
                quoteElement.style.animation = 'fadeInUp 1s ease forwards';
                authorElement.style.animation = 'fadeInUp 1s ease 0.5s forwards';
            }, 1000);
        }

        updateQuote();
        setInterval(updateQuote, 5000);
    </script>
</body>
</html>