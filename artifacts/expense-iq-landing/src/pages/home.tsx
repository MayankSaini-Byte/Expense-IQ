import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowRight, BrainCircuit, HeartPulse, LineChart, Sparkles, Smartphone, ShieldCheck, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

export default function Home() {
  return (
    <div className="flex flex-col min-h-[100dvh] overflow-x-hidden font-sans">
      {/* Navbar */}
      <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-xl border-b border-border/40">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary/10 p-1.5 rounded-lg">
              <BrainCircuit className="h-6 w-6 text-primary" />
            </div>
            <span className="font-bold text-xl tracking-tight text-foreground">Expense IQ</span>
          </div>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-muted-foreground">
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How it Works</a>
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#philosophy" className="hover:text-foreground transition-colors">Philosophy</a>
          </nav>
          <div className="flex items-center gap-4">
            <a href="/app/" className="text-sm font-medium hover:text-primary transition-colors hidden sm:block">
              Sign In
            </a>
            <Button asChild className="rounded-full shadow-sm hover:shadow-md transition-all">
              <a href="/app/">Launch App</a>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-24 pb-32 md:pt-32 md:pb-40 overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-background"></div>
          
          <div className="container mx-auto px-4">
            <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-24">
              <motion.div 
                className="flex-1 text-center lg:text-left"
                initial="hidden"
                animate="visible"
                variants={staggerContainer}
              >
                <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                  <Sparkles className="h-4 w-4" />
                  <span>The financial mirror for students</span>
                </motion.div>
                
                <motion.h1 variants={fadeInUp} className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight text-foreground leading-[1.1] mb-6">
                  Understand <span className="text-primary italic font-serif">why</span> you spend, <br className="hidden lg:block"/>
                  not just what you spend.
                </motion.h1>
                
                <motion.p variants={fadeInUp} className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                  Expense IQ is the journal that meets your budget. We quietly reflect your patterns, stress triggers, and FOMO habits so you can build a healthier relationship with money in college.
                </motion.p>
                
                <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-center gap-4 justify-center lg:justify-start">
                  <Button size="lg" className="rounded-full h-14 px-8 text-base shadow-lg hover:shadow-xl transition-all" asChild>
                    <a href="/app/">
                      Get Started Free
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </a>
                  </Button>
                  <Button variant="outline" size="lg" className="rounded-full h-14 px-8 text-base bg-white border-border/50 hover:bg-gray-50/50">
                    See How it Works
                  </Button>
                </motion.div>
              </motion.div>

              <motion.div 
                className="flex-1 relative w-full max-w-xl lg:max-w-none"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
              >
                <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-border/50 bg-white">
                  <img 
                    src="/hero-desk.png" 
                    alt="Student desk setup with Expense IQ app" 
                    className="w-full h-auto object-cover aspect-video sm:aspect-square md:aspect-video lg:aspect-[4/3]"
                  />
                  <div className="absolute inset-0 ring-1 ring-inset ring-black/10 rounded-3xl"></div>
                </div>
                
                {/* Floating badge */}
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8, duration: 0.5 }}
                  className="absolute -bottom-6 -left-6 md:-left-12 bg-white rounded-2xl p-4 shadow-xl border border-border/50 flex items-center gap-4"
                >
                  <div className="bg-primary/10 p-3 rounded-xl text-primary">
                    <HeartPulse className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">Stress Trigger Identified</p>
                    <p className="text-foreground font-bold">Late night food runs</p>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* The Problem / Mirror Philosophy */}
        <section id="philosophy" className="py-24 bg-white">
          <div className="container mx-auto px-4">
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              variants={staggerContainer}
              className="max-w-3xl mx-auto text-center mb-16"
            >
              <motion.h2 variants={fadeInUp} className="text-3xl md:text-4xl font-bold tracking-tight mb-6">
                Budgeting apps tell you you're broke. <br/>
                <span className="text-primary font-serif italic">We tell you why.</span>
              </motion.h2>
              <motion.p variants={fadeInUp} className="text-lg text-muted-foreground">
                College is stressful enough without an app yelling at you for buying coffee. Expense IQ is designed like a mirror, not a ledger. It's about self-awareness, not guilt trips.
              </motion.p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: <BrainCircuit className="h-8 w-8 text-primary" />,
                  title: "Behavioral Patterns",
                  desc: "We track the mood attached to your spending, not just the category."
                },
                {
                  icon: <HeartPulse className="h-8 w-8 text-primary" />,
                  title: "Stress & FOMO Tracking",
                  desc: "See how midterms and social pressure impact your wallet."
                },
                {
                  icon: <LineChart className="h-8 w-8 text-primary" />,
                  title: "Gentle Insights",
                  desc: "No red alerts. Just calm, reflective insights on your habits."
                }
              ].map((feature, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.2 }}
                  className="bg-background rounded-3xl p-8 border border-border/50 hover:shadow-lg transition-shadow"
                >
                  <div className="bg-white w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm border border-border/50 mb-6">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Feature: Emotional Triggers */}
        <section id="features" className="py-24 bg-background overflow-hidden">
          <div className="container mx-auto px-4">
            <div className="flex flex-col lg:flex-row items-center gap-16">
              <motion.div 
                className="flex-1 order-2 lg:order-1 relative"
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <div className="rounded-3xl overflow-hidden shadow-2xl border border-border/50 bg-white">
                  <img src="/feature-triggers.png" alt="Abstract emotional spending" className="w-full h-auto" />
                </div>
              </motion.div>
              
              <motion.div 
                className="flex-1 order-1 lg:order-2"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={staggerContainer}
              >
                <motion.div variants={fadeInUp} className="text-sm font-bold text-primary tracking-wider uppercase mb-3">Emotional Intelligence</motion.div>
                <motion.h2 variants={fadeInUp} className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
                  Track the feeling, <br/>not just the receipt.
                </motion.h2>
                <motion.p variants={fadeInUp} className="text-lg text-muted-foreground mb-8">
                  When you log an expense, we ask how you felt. Over time, you'll see clearly if you're spending to cope with stress, combat boredom, or out of pure joy.
                </motion.p>
                <motion.ul variants={staggerContainer} className="space-y-4">
                  {[
                    "Identify your most expensive emotions",
                    "Spot trends before midterms and finals",
                    "Separate joyful spending from coping spending"
                  ].map((item, i) => (
                    <motion.li key={i} variants={fadeInUp} className="flex items-center gap-3">
                      <div className="bg-primary/10 rounded-full p-1 text-primary">
                        <ShieldCheck className="h-4 w-4" />
                      </div>
                      <span className="font-medium text-foreground/80">{item}</span>
                    </motion.li>
                  ))}
                </motion.ul>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Feature: FOMO */}
        <section className="py-24 bg-white">
          <div className="container mx-auto px-4">
            <div className="flex flex-col lg:flex-row items-center gap-16">
              <motion.div 
                className="flex-1"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={staggerContainer}
              >
                <motion.div variants={fadeInUp} className="text-sm font-bold text-primary tracking-wider uppercase mb-3">Social Dynamics</motion.div>
                <motion.h2 variants={fadeInUp} className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
                  Quantify your FOMO.
                </motion.h2>
                <motion.p variants={fadeInUp} className="text-lg text-muted-foreground mb-8">
                  Peer pressure is the invisible tax on college students. We help you track 'Social/FOMO' spending so you can decide which outings are actually worth it, and which ones you're just doing because everyone else is.
                </motion.p>
                <motion.div variants={fadeInUp}>
                  <Button variant="outline" className="rounded-full group">
                    Explore Insights 
                    <ArrowUpRight className="ml-2 h-4 w-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                  </Button>
                </motion.div>
              </motion.div>

              <motion.div 
                className="flex-1 relative"
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <div className="rounded-3xl overflow-hidden shadow-2xl border border-border/50 bg-background">
                  <img src="/feature-fomo.png" alt="FOMO Tracking Illustration" className="w-full h-auto" />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 md:py-32 relative overflow-hidden">
          <div className="absolute inset-0 bg-primary"></div>
          {/* Subtle pattern or gradient overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/10 to-transparent"></div>
          
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl mx-auto text-center text-primary-foreground">
              <motion.h2 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-4xl md:text-6xl font-bold tracking-tight mb-8"
              >
                Ready to look in the mirror?
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="text-xl md:text-2xl text-primary-foreground/80 mb-12 max-w-2xl mx-auto font-light"
              >
                Join thousands of students building a healthier, more mindful relationship with their money. No lectures, no guilt.
              </motion.p>
              
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="flex flex-col sm:flex-row items-center justify-center gap-4"
              >
                <Button size="lg" variant="secondary" className="rounded-full h-16 px-10 text-lg font-bold text-primary hover:bg-white hover:scale-105 transition-all" asChild>
                  <a href="/app/">
                    Launch Expense IQ
                  </a>
                </Button>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-border/40 py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <BrainCircuit className="h-6 w-6 text-primary" />
              <span className="font-bold text-lg text-foreground tracking-tight">Expense IQ</span>
            </div>
            <div className="flex gap-8 text-sm text-muted-foreground">
              <a href="#" className="hover:text-primary transition-colors">Privacy</a>
              <a href="#" className="hover:text-primary transition-colors">Terms</a>
              <a href="#" className="hover:text-primary transition-colors">Contact</a>
            </div>
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} Expense IQ. Built for students.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
