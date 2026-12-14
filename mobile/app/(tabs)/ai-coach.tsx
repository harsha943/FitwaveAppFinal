import React, { useState, useRef, useEffect, ReactNode } from 'react';
import { StyleSheet, Text, View, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, SafeAreaView } from 'react-native';
import { useApp } from '../../components/AppContext';
import { Send, Bot, User as UserIcon, Sparkles } from 'lucide-react-native';

// Custom Markdown-to-React-Native compiler to draw tables, lists, and bold text on mobile screens
function MarkdownText({ text }: { text: string }) {
  if (!text) return null;

  const lines = text.split('\n');
  const renderedElements: ReactNode[] = [];
  let tableRows: string[][] = [];
  let isInTable = false;

  const parseBold = (str: string, keyPrefix: string): ReactNode => {
    const parts = str.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, index) => {
      if (index % 2 === 1) {
        return <Text key={`${keyPrefix}-bold-${index}`} style={styles.boldText}>{part}</Text>;
      }
      return <Text key={`${keyPrefix}-text-${index}`} style={styles.normalText}>{part}</Text>;
    });
  };

  lines.forEach((line, lineIdx) => {
    const trimmed = line.trim();

    // Table Parser
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      isInTable = true;
      if (trimmed.includes('---')) return;

      const cells = trimmed
        .split('|')
        .map(c => c.trim())
        .filter((_, i, arr) => i > 0 && i < arr.length - 1);

      tableRows.push(cells);
      return;
    } else if (isInTable) {
      if (tableRows.length > 0) {
        renderedElements.push(
          <View key={`table-${lineIdx}`} style={styles.table}>
            {tableRows.map((row, rIdx) => (
              <View key={`row-${rIdx}`} style={[styles.tableRow, rIdx === 0 && styles.tableHeaderRow]}>
                {row.map((cell, cIdx) => (
                  <Text
                    key={`cell-${cIdx}`}
                    style={[
                      styles.tableCell,
                      rIdx === 0 ? styles.tableHeaderCell : styles.tableBodyCell,
                      { flex: 1 }
                    ]}
                  >
                    {parseBold(cell, `table-${lineIdx}-${rIdx}-${cIdx}`)}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        );
      }
      tableRows = [];
      isInTable = false;
    }

    if (trimmed.startsWith('### ')) {
      renderedElements.push(
        <Text key={lineIdx} style={styles.h3}>
          {parseBold(trimmed.substring(4), `h3-${lineIdx}`)}
        </Text>
      );
    } else if (trimmed.startsWith('## ')) {
      renderedElements.push(
        <Text key={lineIdx} style={styles.h2}>
          {parseBold(trimmed.substring(3), `h2-${lineIdx}`)}
        </Text>
      );
    } else if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
      renderedElements.push(
        <View key={lineIdx} style={styles.listItem}>
          <Text style={styles.bulletPoint}>•</Text>
          <Text style={styles.listItemText}>
            {parseBold(trimmed.substring(2), `li-${lineIdx}`)}
          </Text>
        </View>
      );
    } else if (trimmed !== '') {
      renderedElements.push(
        <Text key={lineIdx} style={styles.paragraph}>
          {parseBold(line, `p-${lineIdx}`)}
        </Text>
      );
    }
  });

  // Table catch at end of line loops
  if (isInTable && tableRows.length > 0) {
    renderedElements.push(
      <View key="table-end" style={styles.table}>
        {tableRows.map((row, rIdx) => (
          <View key={`row-${rIdx}`} style={[styles.tableRow, rIdx === 0 && styles.tableHeaderRow]}>
            {row.map((cell, cIdx) => (
              <Text
                key={`cell-${cIdx}`}
                style={[
                  styles.tableCell,
                  rIdx === 0 ? styles.tableHeaderCell : styles.tableBodyCell,
                  { flex: 1 }
                ]}
              >
                {parseBold(cell, `table-end-${rIdx}-${cIdx}`)}
              </Text>
            ))}
          </View>
        ))}
      </View>
    );
  }

  return <View style={styles.markdownContainer}>{renderedElements}</View>;
}

export default function AiCoachScreen() {
  const { chatMessages, aiLoading, sendMessage } = useApp();
  const [input, setInput] = useState<string>('');
  const [activeTopic, setActiveTopic] = useState<string>('all');
  const scrollRef = useRef<ScrollView | null>(null);

  const topics = [
    { id: 'all', label: '🔥 All Topics' },
    { id: 'hypertrophy', label: '💪 Hypertrophy' },
    { id: 'fatloss', label: '🏃 Fat Loss' },
    { id: 'form', label: '🎯 Form & Cues' },
    { id: 'nutrition', label: '🥑 Nutrition' },
    { id: 'supplements', label: '💊 Supplements' },
    { id: 'recovery', label: '⚡ Recovery' },
    { id: 'routines', label: '⏱️ Routines' },
  ];

  const allPrompts = [
    { topic: 'hypertrophy', label: '💪 4-Day PPL Split', text: 'Provide a 4-Day Push Pull Legs split for muscle building.' },
    { topic: 'hypertrophy', label: '📈 Progressive Overload Guide', text: 'Explain progressive overload and how to apply it.' },
    { topic: 'hypertrophy', label: '🔥 Bigger Arms Protocol', text: 'Give me a specific routine to increase arm size.' },
    { topic: 'hypertrophy', label: '🛡️ Upper Chest Focus', text: 'What are the best exercises for upper chest development?' },
    { topic: 'hypertrophy', label: '🦵 Leg Hypertrophy Blueprint', text: 'Create a leg day routine focused on maximum hypertrophy.' },
    { topic: 'hypertrophy', label: '⚡ Optimal Rest Between Sets', text: 'How long should I rest between sets for muscle growth?' },
    
    { topic: 'fatloss', label: '🎯 RPE & Proximity to Failure', text: 'Explain RPE and how close to failure I should train.' },
    { topic: 'fatloss', label: '🏃 HIIT vs Zone 2 Cardio', text: 'Compare HIIT and Zone 2 cardio for fat loss.' },
    { topic: 'fatloss', label: '📉 Caloric Deficit Calculator', text: 'How do I calculate a safe caloric deficit for fat loss?' },
    { topic: 'fatloss', label: '⚡ Fasted Cardio Truth', text: 'Is fasted cardio actually better for burning fat?' },
    { topic: 'fatloss', label: '🔥 Preserve Muscle in a Cut', text: 'How can I preserve my muscle mass while losing weight?' },
    { topic: 'fatloss', label: '🥊 20-min HIIT Blast', text: 'Give me a 20-minute high-intensity interval training routine.' },

    { topic: 'form', label: '⚡ Fix Squat Knee Valgus', text: 'My knees cave in during squats. How do I fix this?' },
    { topic: 'form', label: '🏋️ Bench Shoulder Protection', text: 'How do I protect my shoulders during bench press?' },
    { topic: 'form', label: '🛡️ Deadlift Lower Back Fix', text: 'How can I prevent lower back pain during deadlifts?' },
    { topic: 'form', label: '🔄 Rotator Cuff Warm-Up', text: 'Provide a quick rotator cuff warm-up routine.' },
    { topic: 'form', label: '🦵 Ankle Mobility for Squats', text: 'What are some exercises to improve ankle mobility for deeper squats?' },
  ];

  const visiblePrompts = activeTopic === 'all' 
    ? allPrompts 
    : allPrompts.filter(p => p.topic === activeTopic);

  const handleSend = () => {
    if (input.trim() === '' || aiLoading) return;
    sendMessage(input);
    setInput('');
  };

  const handleQuickPrompt = (text: string) => {
    if (aiLoading) return;
    sendMessage(text);
  };

  useEffect(() => {
    // Timeout to ensure content size recalculations on layout updates
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [chatMessages, aiLoading]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTitleContainer}>
            <View style={styles.logoBadge}>
              <Sparkles size={16} color="#00f2fe" />
            </View>
            <View>
              <Text style={styles.title}>AI Coach</Text>
              <Text style={styles.subtitle}>Gemini Personal Gym Assistant</Text>
            </View>
          </View>
        </View>

        {/* Message Stream */}
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.chatContainer}
          style={{ flex: 1 }}
        >
          {chatMessages.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Bot size={40} color="#4facfe" />
              <Text style={styles.emptyTitle}>Chat with your Fitness Coach</Text>
              <Text style={styles.emptyDesc}>Get gym advice, meal suggestions, and macro analysis. Tap a prompt below to start!</Text>
              
              <View style={styles.presetsContainer}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.topicsScroll} contentContainerStyle={styles.topicsContent}>
                  {topics.map((t) => (
                    <TouchableOpacity 
                      key={t.id} 
                      style={[styles.topicBtn, activeTopic === t.id && styles.topicBtnActive]} 
                      onPress={() => setActiveTopic(t.id)}
                    >
                      <Text style={[styles.topicText, activeTopic === t.id && styles.topicTextActive]}>{t.label}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                <View style={styles.presetsGrid}>
                  {visiblePrompts.map((p, idx) => (
                    <TouchableOpacity key={idx} style={styles.presetBtn} onPress={() => handleQuickPrompt(p.text)}>
                      <Text style={styles.presetText}>{p.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          ) : (
            chatMessages.map((m, idx) => (
              <View
                key={idx}
                style={[
                  styles.messageRow,
                  m.sender === 'user' ? styles.userRow : styles.aiRow
                ]}
              >
                {m.sender === 'ai' && (
                  <View style={styles.avatarAi}>
                    <Bot size={12} color="#00f2fe" />
                  </View>
                )}
                
                <View style={[
                  styles.bubble,
                  m.sender === 'user' ? styles.userBubble : styles.aiBubble
                ]}>
                  <MarkdownText text={m.text} />
                </View>
                
                {m.sender === 'user' && (
                  <View style={styles.avatarUser}>
                    <UserIcon size={12} color="#a154f2" />
                  </View>
                )}
              </View>
            ))
          )}

          {aiLoading && (
            <View style={styles.messageRow}>
              <View style={styles.avatarAi}>
                <Bot size={12} color="#00f2fe" />
              </View>
              <View style={[styles.bubble, styles.aiBubble, styles.loadingBubble]}>
                <ActivityIndicator size="small" color="#00f2fe" />
                <Text style={styles.loadingText}>Coach is thinking...</Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input Bar */}
        <View style={styles.inputBar}>
          <TextInput
            placeholder="Type message to coach..."
            placeholderTextColor="#8e9bb4"
            style={styles.input}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={handleSend}
            editable={!aiLoading}
          />
          <TouchableOpacity style={styles.sendBtn} onPress={handleSend} disabled={aiLoading}>
            <Send size={16} color="black" />
          </TouchableOpacity>
        </View>

      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#090a0f',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: 'rgba(0, 242, 254, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 254, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
  },
  subtitle: {
    color: '#8e9bb4',
    fontSize: 11,
  },
  chatContainer: {
    padding: 16,
    gap: 12,
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  emptyTitle: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 6,
  },
  emptyDesc: {
    color: '#8e9bb4',
    fontSize: 12,
    textAlign: 'center',
    paddingHorizontal: 24,
    lineHeight: 18,
  },
  presetsContainer: {
    width: '100%',
    marginTop: 15,
  },
  topicsScroll: {
    marginBottom: 15,
  },
  topicsContent: {
    paddingHorizontal: 16,
    gap: 8,
  },
  topicBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  topicBtnActive: {
    backgroundColor: 'rgba(0, 242, 254, 0.15)',
    borderColor: '#00f2fe',
  },
  topicText: {
    color: '#8e9bb4',
    fontSize: 13,
    fontWeight: '600',
  },
  topicTextActive: {
    color: '#00f2fe',
  },
  presetsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 10,
    justifyContent: 'center',
  },
  presetBtn: {
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  presetText: {
    color: '#e2e8f0',
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
  messageRow: {
    flexDirection: 'row',
    gap: 8,
    maxWidth: '85%',
  },
  userRow: {
    alignSelf: 'flex-end',
  },
  aiRow: {
    alignSelf: 'flex-start',
  },
  avatarAi: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(0, 242, 254, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(0, 242, 254, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-end',
    marginBottom: 4,
  },
  avatarUser: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(161, 84, 242, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(161, 84, 242, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'flex-end',
    marginBottom: 4,
  },
  bubble: {
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  userBubble: {
    backgroundColor: 'rgba(161, 84, 242, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(161, 84, 242, 0.25)',
    borderBottomRightRadius: 2,
  },
  aiBubble: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
    borderBottomLeftRadius: 2,
  },
  loadingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loadingText: {
    color: '#8e9bb4',
    fontSize: 12,
  },
  inputBar: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    backgroundColor: '#090a0f',
    gap: 10,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 10,
    color: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  sendBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#00f2fe',
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Markdown compiler styles
  markdownContainer: {},
  normalText: {
    color: '#f3f4f6',
    fontSize: 13,
    lineHeight: 18,
  },
  boldText: {
    color: '#00f2fe',
    fontWeight: '700',
    fontSize: 13,
  },
  paragraph: {
    marginBottom: 6,
  },
  h2: {
    fontSize: 15,
    fontWeight: '800',
    color: '#a154f2',
    marginTop: 8,
    marginBottom: 4,
  },
  h3: {
    fontSize: 14,
    fontWeight: '700',
    color: '#00f2fe',
    marginTop: 6,
    marginBottom: 4,
  },
  listItem: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 3,
  },
  bulletPoint: {
    color: '#00f2fe',
    fontSize: 14,
    lineHeight: 16,
  },
  listItemText: {
    color: '#f3f4f6',
    fontSize: 13,
    flex: 1,
    lineHeight: 16,
  },
  table: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 6,
    marginVertical: 8,
    overflow: 'hidden',
    width: '100%',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  tableHeaderRow: {
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  tableCell: {
    padding: 6,
    fontSize: 11,
  },
  tableHeaderCell: {
    fontWeight: '700',
    color: '#ffffff',
  },
  tableBodyCell: {
    color: '#f3f4f6',
  },
});
