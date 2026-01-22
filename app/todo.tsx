import { View, ScrollView, Text } from "react-native";
import {
  Appbar,
  TextInput,
  Surface,
  Checkbox,
  List,
  Button,
} from "react-native-paper";
import { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";

type Todo = {
  id: string;
  title: string;
  completed: boolean;
};

export default function TodoPage() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");

  // EDIT STATE
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editText, setEditText] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  async function LoadTodo() {
    const storedTodos = await AsyncStorage.getItem("todos");
    if (storedTodos) setTodos(JSON.parse(storedTodos));
  }

  useEffect(() => {
    LoadTodo();
  }, []);

  async function addTodo() {
    if (!input.trim()) return;

    const newTodo: Todo = {
      id: Math.random().toString(),
      title: input,
      completed: false,
    };

    const updatedTodos = [newTodo, ...todos];
    setTodos(updatedTodos);
    setInput("");
    await AsyncStorage.setItem("todos", JSON.stringify(updatedTodos));
  }

  async function deleteTodo(id: string) {
    const updatedTodos = todos.filter((todo) => todo.id !== id);
    setTodos(updatedTodos);
    await AsyncStorage.setItem("todos", JSON.stringify(updatedTodos));
  }

  async function toggleTodo(id: string) {
    const updatedTodos = todos.map((todo) =>
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    setTodos(updatedTodos);
    await AsyncStorage.setItem("todos", JSON.stringify(updatedTodos));
  }

  // OPEN EDIT
  function openEdit(todo: Todo) {
    setSelectedId(todo.id);
    setEditText(todo.title);
    setIsEditOpen(true);
  }

  // SAVE EDIT
  async function saveEdit() {
    if (!selectedId || !editText.trim()) return;

    const updatedTodos = todos.map((todo) =>
      todo.id === selectedId ? { ...todo, title: editText } : todo
    );

    setTodos(updatedTodos);
    await AsyncStorage.setItem("todos", JSON.stringify(updatedTodos));

    setIsEditOpen(false);
    setSelectedId(null);
    setEditText("");
  }

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Appbar.Header>
        <Appbar.BackAction onPress={() => {}} />
        <Appbar.Content title="Todo" />
      </Appbar.Header>

      <View style={{ padding: 16, flex: 1 }}>
        <Surface style={{ padding: 16, borderRadius: 12, elevation: 4 }}>
          <TextInput
            label="New Todo"
            value={input}
            onChangeText={setInput}
            mode="outlined"
            right={<TextInput.Icon icon="plus" onPress={addTodo} />}
          />
        </Surface>

        <ScrollView style={{ marginTop: 16 }}>
          {todos.map((todo) => (
            <Surface
              key={todo.id}
              style={{ marginBottom: 12, borderRadius: 8, elevation: 2 }}
            >
              <List.Item
  title={() => <Text>{todo.title}</Text>}
  left={() => (
    <Checkbox
      status={todo.completed ? "checked" : "unchecked"}
      onPress={() => toggleTodo(todo.id)}
    />
  )}
  right={() => (
    <View style={{ flexDirection: "row" }}>
      <Button onPress={() => openEdit(todo)}>Edit</Button>
      <Button
        onPress={() => deleteTodo(todo.id)}
        textColor="green"
      >
        Delete
      </Button>
    </View>
  )}
/>

            </Surface>
          ))}
        </ScrollView>
      </View>

      // SAVE EDIT
      {isEditOpen && (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(138, 136, 136, 0.36)",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <Surface style={{ padding: 20, borderRadius: 12 }}>
            <Text style={{ fontSize: 18, marginBottom: 12 }}>
              Edit Todo
            </Text>

            <TextInput
              value={editText}
              onChangeText={setEditText}
              mode="outlined"
            />

            <View
              style={{
                flexDirection: "row",
                justifyContent: "flex-end",
                marginTop: 16,
              }}
            >
              <Button onPress={() => setIsEditOpen(false)}>Cancel</Button>
              <Button onPress={saveEdit}>Save</Button>
            </View>
          </Surface>
        </View>
      )}
    </SafeAreaView>
  );
}
