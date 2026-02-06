import React, { useEffect, useRef, useState } from 'react';
import { Heart, Users, Briefcase } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../contexts/AuthContext';
import { astroAPI } from '../services/api';

const Sun = () => {
  const canvasRef = useRef(null);
  const { user } = useAuth();
  const [sunSign, setSunSign] = useState('Leo');
  const [loading, setLoading] = useState(true);

  // Fetch user's sun sign
  useEffect(() => {
    const fetchSunSign = async () => {
      if (!user?.birth?.date) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await astroAPI.getNatal({
          date: user.birth.date,
          month: user.birth.month,
          year: user.birth.year,
          hour: user.birth.hour || 0,
          minute: user.birth.minute || 0,
          latitude: user.birth.latitude || 0,
          longitude: user.birth.longitude || 0,
          timezone: user.birth.timezone || 0
        });

        if (response.data?.data?.sunSign) {
          setSunSign(response.data.data.sunSign);
        }
      } catch (err) {
        console.error('Failed to fetch sun sign:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSunSign();
  }, [user]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let stars = [];
    let animationFrameId;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initStars();
    };

    class Star {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 2;
        this.opacity = Math.random();
        this.speed = Math.random() * 0.01 + 0.002;
      }
      draw() {
        ctx.fillStyle = `rgba(255, 255, 255, ${this.opacity})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
      update() {
        this.opacity += this.speed;
        if (this.opacity > 1 || this.opacity < 0.1) this.speed = -this.speed;
      }
    }

    const initStars = () => {
      stars = [];
      const count = (canvas.width * canvas.height) / 8000;
      for (let i = 0; i < count; i++) stars.push(new Star());
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach((star) => {
        star.update();
        star.draw();
      });
      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resize);
    resize();
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="bg-[#050505] min-h-screen text-white overflow-x-hidden selection:bg-purple-500/30">
      <canvas ref={canvasRef} className="fixed top-0 left-0 w-full h-full z-0 pointer-events-none" />

      <Navbar />

      <main className="relative z-10 max-w-5xl mx-auto pt-32 px-5 pb-20">
        {/* Hero Section */}
        <section className="flex flex-col md:flex-row items-center gap-10 mb-16 text-center md:text-left">
          <div className="text-8xl md:text-9xl leading-none bg-linear-to-br from-purple-500 to-amber-400 bg-clip-text text-transparent filter drop-shadow-[0_0_20px_rgba(168,85,247,0.4)]">
            ♌
          </div>
          <div className="flex-1">
            <h1 className="text-5xl md:text-7xl font-bold uppercase tracking-widest mb-2">
              {loading ? 'Loading...' : sunSign}
            </h1>
            <p className="text-white/60 italic text-lg mb-6">
              {loading ? 'Calculating your Sun Sign...' : `Your Sun Sign — ${getSunSignDescription(sunSign)}`}
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <MetaItem label="Date" value={getSunSignDates(sunSign)} />
              <MetaItem label="Element" value={getSunSignElement(sunSign)} />
              <MetaItem label="Ruler" value={getSunSignRuler(sunSign)} />
            </div>
          </div>
        </section>

        {/* Essence Card */}
        {!loading && (
          <div className="bg-white/5 backdrop-blur-xl border border-purple-500/30 rounded-[30px] p-8 md:p-12 mb-8 hover:border-purple-500/50 transition-colors">
            <h2 className="text-3xl font-semibold text-amber-400 mb-4">The Essence of {sunSign}</h2>
            <p className="text-lg leading-relaxed text-white/80 font-light">
              {getSunSignEssence(sunSign)}
            </p>
          </div>
        )}

        {/* Detail Cards */}
        {!loading && (
          <div className="bg-white/5 backdrop-blur-xl border border-purple-500/30 rounded-[30px] p-8 md:p-12 space-y-12">
            <ContentSection 
              Icon={Heart} 
              title="Love & Romance" 
              text={getSunSignLove(sunSign)} 
            />
            <ContentSection 
              Icon={Users} 
              title="Friends & Family" 
              text={getSunSignFriends(sunSign)} 
            />
            <ContentSection 
              Icon={Briefcase} 
              title="Career & Ambition" 
              text={getSunSignCareer(sunSign)} 
            />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

// Helper Components
const MetaItem = ({ label, value }) => (
  <div className="bg-white/5 border border-white/10 rounded-xl px-5 py-3 text-center">
    <span className="block text-[10px] uppercase tracking-widest text-purple-400 font-bold mb-1">{label}</span>
    <span className="text-base font-semibold">{value}</span>
  </div>
);

const ContentSection = ({ Icon, title, text }) => (
  <div className="grid grid-cols-1 md:grid-cols-[80px_1fr] gap-6 md:gap-8 group">
    <div className="mx-auto md:mx-0 w-16 h-16 rounded-full bg-purple-500/10 border border-purple-500 flex items-center justify-center text-purple-400 group-hover:bg-purple-500 group-hover:text-white transition-all duration-300">
      <Icon size={28} />
    </div>
    <div className="text-center md:text-left">
      <h2 className="text-2xl font-semibold mb-3">{title}</h2>
      <p className="text-white/70 leading-relaxed font-light">{text}</p>
    </div>
  </div>
);

// Helper functions for sign data
const signData = {
  Aries: {
    dates: 'March 21 - April 19',
    element: 'Fire',
    ruler: 'Mars',
    description: 'The Pioneer',
    essence: 'Aries is the first sign of the zodiac, representing new beginnings and raw energy. You are bold, assertive, and unafraid to take the lead. Your pioneering spirit drives you to be first in everything, and your natural confidence inspires others to follow. You thrive on challenges and are always ready for the next adventure.',
    love: 'In love, Aries is passionate and direct. You don\'t play games—you go after what you want with full intensity. You seek a partner who can keep up with your energy and isn\'t intimidated by your assertiveness. You\'re fiercely loyal and protective of those you love, but you need independence and excitement in your relationships.',
    friends: 'You are the initiator in your friend group, always organizing activities and bringing energy to gatherings. Friends appreciate your honesty and directness, even if it can be blunt at times. You have a small, tight-knit circle of trusted friends who understand your need for action and adventure.',
    career: 'Aries excels in competitive fields and leadership roles. You thrive in environments where you can take initiative and make quick decisions. Entrepreneurship, sales, athletics, and any field requiring courage and determination are perfect for you. You\'re not afraid to take risks and often succeed through sheer willpower.'
  },
  Taurus: {
    dates: 'April 20 - May 20',
    element: 'Earth',
    ruler: 'Venus',
    description: 'The Builder',
    essence: 'Taurus is the sign of stability, sensuality, and material security. You are grounded, patient, and have an appreciation for the finer things in life. Your determination is unmatched, and once you set your mind to something, nothing can stop you. You value comfort, beauty, and consistency in all areas of life.',
    love: 'In love, Taurus is devoted and sensual. You seek a stable, long-term partnership built on trust and mutual respect. You express love through physical touch, quality time, and providing for your partner. You\'re incredibly loyal and patient, but you can be possessive and stubborn when your security feels threatened.',
    friends: 'You are the reliable friend who always shows up. Friends know they can count on you for practical advice and unwavering support. You prefer quality over quantity in friendships and maintain deep, long-lasting connections. You enjoy hosting gatherings and creating beautiful, comfortable spaces for your loved ones.',
    career: 'Taurus excels in fields related to finance, real estate, art, food, and luxury goods. You have a natural talent for building wealth and creating beautiful things. Your patience and persistence make you successful in long-term projects. You prefer stable, secure careers where you can see tangible results of your efforts.'
  },
  Gemini: {
    dates: 'May 21 - June 20',
    element: 'Air',
    ruler: 'Mercury',
    description: 'The Communicator',
    essence: 'Gemini is the sign of communication, curiosity, and adaptability. You are intellectually curious, quick-witted, and always seeking new information. Your dual nature allows you to see multiple perspectives, making you an excellent communicator and problem-solver. You thrive on mental stimulation and variety.',
    love: 'In love, Gemini seeks intellectual connection and constant communication. You need a partner who can engage you mentally and keep up with your quick mind. You\'re playful, flirtatious, and enjoy the excitement of new relationships. However, you may struggle with commitment if you feel restricted or bored.',
    friends: 'You are the social butterfly of your friend group, always knowing what\'s happening and connecting people. Friends appreciate your wit, humor, and ability to adapt to any situation. You have a wide network of acquaintances but a few close friends who truly understand your need for mental stimulation.',
    career: 'Gemini excels in communication, media, writing, teaching, and technology. Your natural curiosity and adaptability make you successful in fast-paced, ever-changing environments. You\'re skilled at multitasking and can excel in multiple fields simultaneously. Networking and information gathering are your strengths.'
  },
  Cancer: {
    dates: 'June 21 - July 22',
    element: 'Water',
    ruler: 'The Moon',
    description: 'The Nurturer',
    essence: 'Cancer is the sign of home, family, and emotional depth. You are intuitive, nurturing, and deeply connected to your emotions and memories. Your protective nature makes you fiercely loyal to those you love. You have a strong need for security and create safe, comfortable spaces for yourself and others.',
    love: 'In love, Cancer is deeply emotional and committed. You seek a partner who provides emotional security and understands your need for closeness. You express love through nurturing, caring gestures, and creating a home together. You\'re incredibly loyal but can be moody and need reassurance when feeling insecure.',
    friends: 'You are the caring friend who remembers birthdays and always checks in on others. Friends know they can come to you for emotional support and understanding. You prefer intimate gatherings over large parties and value deep, meaningful connections. Your home is often the gathering place for close friends.',
    career: 'Cancer excels in caregiving professions, hospitality, real estate, and anything involving nurturing others. Your emotional intelligence and intuition make you excellent at understanding people\'s needs. You prefer stable careers that allow you to create security for yourself and your family.'
  },
  Leo: {
    dates: 'July 23 - August 22',
    element: 'Fire',
    ruler: 'The Sun',
    description: 'The Leader',
    essence: 'Leo is the king of the zodiac, ruled by the Sun itself. You are bold, intelligent, warm, and courageous. A natural-born leader, you possess a self-confidence that allows you to dominate any room you enter. While you love the spotlight, your greatest strength is your massive heart and your fierce loyalty to those you love.',
    love: 'In love, Leo is passionate and adventurous. You don\'t just love; you adore. You seek a partner who can match your intensity and isn\'t afraid to let you shine. You are generous with your affection, but you require constant appreciation and loyalty in return.',
    friends: 'You are the \'protector\' of the group. Friends look to you for strength and a good time. In family life, you are deeply committed and often take on the role of the provider or the organizer. You have a small, trusted circle, and you would go to the ends of the earth for them.',
    career: 'A Leo is never satisfied being just another employee. You crave authority and creative freedom. Whether in the arts, management, or entrepreneurship, you thrive when you are the one making the decisions. Your charisma makes you a natural at sales and public speaking.'
  },
  Virgo: {
    dates: 'August 23 - September 22',
    element: 'Earth',
    ruler: 'Mercury',
    description: 'The Perfectionist',
    essence: 'Virgo is the sign of service, analysis, and attention to detail. You are practical, methodical, and have a keen eye for improvement. Your analytical mind allows you to see what others miss, and your desire to help makes you invaluable. You strive for perfection in everything you do, sometimes to your own detriment.',
    love: 'In love, Virgo is devoted and practical. You show love through acts of service and attention to detail. You seek a partner who appreciates your thoughtfulness and shares your values. You can be critical and may struggle with expressing emotions, but your loyalty and reliability are unmatched.',
    friends: 'You are the helpful friend who always has solutions and practical advice. Friends appreciate your reliability and attention to detail. You prefer meaningful conversations over small talk and value friends who share your standards and values. You\'re always willing to help but may need to learn to ask for help yourself.',
    career: 'Virgo excels in healthcare, analysis, editing, organization, and service-oriented fields. Your attention to detail and desire to improve things make you valuable in any role. You prefer structured environments where you can apply your analytical skills and see tangible results of your work.'
  },
  Libra: {
    dates: 'September 23 - October 22',
    element: 'Air',
    ruler: 'Venus',
    description: 'The Diplomat',
    essence: 'Libra is the sign of balance, harmony, and partnership. You are diplomatic, charming, and have a natural sense of aesthetics and justice. Your desire for balance makes you an excellent mediator, and your charm makes you beloved by many. You seek beauty and harmony in all areas of life.',
    love: 'In love, Libra seeks partnership and harmony above all. You are romantic, charming, and go to great lengths to please your partner. You need a relationship that feels balanced and fair. You may struggle with indecision and may avoid conflict, but your desire for harmony makes you a devoted partner.',
    friends: 'You are the peacemaker in your friend group, always trying to maintain harmony and resolve conflicts. Friends appreciate your fairness, charm, and ability to see multiple perspectives. You enjoy social gatherings and creating beautiful experiences for others. You prefer balanced, equal friendships.',
    career: 'Libra excels in law, diplomacy, design, art, and anything requiring balance and aesthetics. Your natural sense of justice and ability to see multiple sides make you excellent at mediation. You thrive in partnerships and collaborative environments where you can create beauty and harmony.'
  },
  Scorpio: {
    dates: 'October 23 - November 21',
    element: 'Water',
    ruler: 'Pluto',
    description: 'The Transformer',
    essence: 'Scorpio is the sign of depth, intensity, and transformation. You are passionate, mysterious, and have an incredible ability to see beneath the surface. Your intensity can be intimidating, but it also gives you the power to transform yourself and others. You are drawn to the mysteries of life and death.',
    love: 'In love, Scorpio is intense and all-consuming. You seek deep, transformative connections and are not interested in superficial relationships. You\'re incredibly loyal but can be possessive and jealous. Your passion is unmatched, and you give your all to those you love, expecting the same in return.',
    friends: 'You have a small, intensely loyal circle of friends who truly know you. You prefer deep, meaningful connections over casual acquaintances. Friends appreciate your loyalty and your ability to help them transform and grow. You\'re private and may take time to trust, but once you do, you\'re a friend for life.',
    career: 'Scorpio excels in psychology, investigation, research, finance, and anything requiring depth and transformation. Your ability to see beneath the surface and your intense focus make you successful in complex fields. You\'re drawn to careers that involve power, transformation, or uncovering hidden truths.'
  },
  Sagittarius: {
    dates: 'November 22 - December 21',
    element: 'Fire',
    ruler: 'Jupiter',
    description: 'The Explorer',
    essence: 'Sagittarius is the sign of adventure, philosophy, and expansion. You are optimistic, freedom-loving, and always seeking new experiences and knowledge. Your philosophical nature drives you to understand the bigger picture, and your adventurous spirit makes you a natural explorer. You value truth and honesty above all.',
    love: 'In love, Sagittarius seeks adventure and intellectual connection. You need a partner who shares your love of freedom and exploration. You\'re honest, sometimes brutally so, and you value authenticity over games. You may struggle with commitment if you feel restricted, but when you find the right partner, you\'re incredibly loyal.',
    friends: 'You are the adventurous friend who\'s always planning the next trip or experience. Friends appreciate your optimism, honesty, and ability to see the bigger picture. You have friends from all walks of life and enjoy diverse social circles. You prefer friends who share your love of adventure and intellectual pursuits.',
    career: 'Sagittarius excels in travel, education, philosophy, publishing, and anything involving expansion and exploration. Your natural optimism and ability to see possibilities make you successful in entrepreneurial ventures. You thrive in careers that allow you freedom, travel, and the opportunity to learn and grow.'
  },
  Capricorn: {
    dates: 'December 22 - January 19',
    element: 'Earth',
    ruler: 'Saturn',
    description: 'The Achiever',
    essence: 'Capricorn is the sign of ambition, discipline, and structure. You are practical, responsible, and have an incredible ability to achieve your goals through hard work and determination. Your sense of responsibility makes you reliable, and your ambition drives you to climb to the top. You value tradition and long-term success.',
    love: 'In love, Capricorn is serious and committed. You seek a partner who shares your values and goals. You may be slow to open up emotionally, but once you do, you\'re incredibly loyal and devoted. You show love through providing security and building a stable future together.',
    friends: 'You are the responsible friend who always follows through on commitments. Friends appreciate your reliability and your ability to give practical advice. You prefer quality over quantity in friendships and value friends who share your ambition and work ethic. You may seem reserved, but you\'re deeply loyal.',
    career: 'Capricorn excels in business, management, finance, and any field requiring discipline and long-term planning. Your ambition and work ethic make you a natural leader. You\'re drawn to careers that offer structure, respect, and the opportunity to build something lasting. Success comes through patience and persistence.'
  },
  Aquarius: {
    dates: 'January 20 - February 18',
    element: 'Air',
    ruler: 'Uranus',
    description: 'The Innovator',
    essence: 'Aquarius is the sign of innovation, independence, and humanitarianism. You are original, forward-thinking, and march to the beat of your own drum. Your unique perspective allows you to see possibilities others miss, and your humanitarian nature drives you to make the world a better place. You value freedom and individuality.',
    love: 'In love, Aquarius seeks intellectual connection and independence. You need a partner who respects your need for space and shares your values. You may seem detached emotionally, but you\'re incredibly loyal to those who understand you. You\'re drawn to unique, unconventional relationships.',
    friends: 'You are the unique friend who brings fresh perspectives and innovative ideas. Friends appreciate your originality and your ability to think outside the box. You have a diverse group of friends from all walks of life. You prefer friendships based on shared values and intellectual connection over emotional dependency.',
    career: 'Aquarius excels in technology, innovation, social causes, and anything requiring original thinking. Your ability to see the future and your humanitarian values make you successful in fields that create positive change. You thrive in environments that allow freedom and innovation.'
  },
  Pisces: {
    dates: 'February 19 - March 20',
    element: 'Water',
    ruler: 'Neptune',
    description: 'The Dreamer',
    essence: 'Pisces is the sign of intuition, compassion, and spirituality. You are sensitive, empathetic, and deeply connected to the emotional and spiritual realms. Your imagination is boundless, and your compassion makes you incredibly caring. You have a natural ability to understand others\' feelings and often absorb the emotions around you.',
    love: 'In love, Pisces is romantic, dreamy, and deeply emotional. You seek a soulmate connection and are willing to sacrifice for love. You\'re incredibly intuitive about your partner\'s needs and show love through empathy and understanding. You may struggle with boundaries and need a partner who can provide stability.',
    friends: 'You are the empathetic friend who always understands and supports others. Friends appreciate your compassion and your ability to listen without judgment. You have a natural ability to help others process their emotions. You prefer intimate, one-on-one connections over large groups.',
    career: 'Pisces excels in the arts, healing professions, spirituality, and anything requiring intuition and compassion. Your creative imagination and empathetic nature make you successful in fields that help others or express beauty. You thrive in careers that allow you to use your intuition and creativity.'
  }
};

function getSunSignDates(sign) {
  return signData[sign]?.dates || 'Unknown';
}

function getSunSignElement(sign) {
  return signData[sign]?.element || 'Unknown';
}

function getSunSignRuler(sign) {
  return signData[sign]?.ruler || 'Unknown';
}

function getSunSignDescription(sign) {
  return signData[sign]?.description || 'Your Sun Sign';
}

function getSunSignEssence(sign) {
  return signData[sign]?.essence || 'Your unique astrological essence.';
}

function getSunSignLove(sign) {
  return signData[sign]?.love || 'Your approach to love and relationships.';
}

function getSunSignFriends(sign) {
  return signData[sign]?.friends || 'Your approach to friendships.';
}

function getSunSignCareer(sign) {
  return signData[sign]?.career || 'Your approach to career and ambition.';
}

export default Sun;