// Modelo de dados para Conhecimento

class Knowledge {
  constructor(id, category, topic, content, addedBy = 'admin') {
    this.id = id;
    this.category = category;
    this.topic = topic;
    this.content = content;
    this.added_by = addedBy;
    this.added_at = new Date().toISOString();
    this.version = 1;
  }

  toJSON() {
    return {
      id: this.id,
      category: this.category,
      topic: this.topic,
      content: this.content,
      added_by: this.added_by,
      added_at: this.added_at,
      version: this.version
    };
  }

  static fromJSON(data) {
    const knowledge = new Knowledge(
      data.id,
      data.category,
      data.topic,
      data.content,
      data.added_by
    );
    knowledge.added_at = data.added_at;
    knowledge.version = data.version || 1;
    return knowledge;
  }
}

module.exports = Knowledge;