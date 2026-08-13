import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "@/theme";

const githubUrl = "https://github.com/pecoelhoo";
const feedbackUrl = "mailto:pmcoelho406@gmail.com?subject=Feedback%20MetroLiveTime";

export default function AboutScreen() {
  return (
    <SafeAreaView edges={["bottom"]} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heading}>
          <Text style={styles.eyebrow}>SOBRE</Text>
          <Text style={styles.title}>Criador da app</Text>
        </View>

        <View style={styles.copy}>
          <Text style={styles.author}>Criado por Pedro Coelho</Text>
          <ExternalLink label="github.com/pecoelhoo" url={githubUrl} />
          <Text style={styles.paragraph}>
            Esta app foi criada para consultar rapidamente os próximos metros em Lisboa e no
            Porto, com uma interface simples e focada no essencial.
          </Text>
          <Text style={styles.paragraph}>
            Projeto independente, usando dados disponibilizados pelas APIs e fontes abertas dos
            operadores.
          </Text>
        </View>

        <View style={styles.feedbackBox}>
          <Text style={styles.feedbackTitle}>Feedback</Text>
          <Text style={styles.paragraph}>
            Encontraste algum problema ou tens uma sugestão? Envia uma mensagem para ajudar a
            melhorar a app.
          </Text>
          <ExternalLink label="pmcoelho406@gmail.com" url={feedbackUrl} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ExternalLink({ label, url }: { label: string; url: string }) {
  return (
    <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(url)}>
      {({ pressed }) => (
        <Text style={[styles.link, pressed && styles.linkPressed]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  content: {
    flexGrow: 1,
    backgroundColor: colors.surface,
    padding: 20,
    paddingBottom: 32,
  },
  heading: {
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    paddingBottom: 16,
  },
  eyebrow: {
    color: colors.primary,
    fontFamily: "monospace",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1,
  },
  title: {
    color: colors.text,
    fontFamily: "monospace",
    fontSize: 27,
    fontWeight: "800",
    marginTop: 8,
  },
  copy: {
    gap: 14,
    paddingVertical: 20,
  },
  author: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
  },
  paragraph: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 23,
  },
  link: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: "700",
    textDecorationLine: "underline",
  },
  linkPressed: {
    color: colors.primaryPressed,
  },
  feedbackBox: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    gap: 10,
    marginTop: 4,
    paddingTop: 20,
  },
  feedbackTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
  },
});
