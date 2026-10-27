---
name: web-development-roadmap
description: >-
  Use this skill when the user asks for guidance, learning roadmap, architecture design, tech stack selection, or code implementation across Fullstack Web Development (Front End: HTML5, CSS3, JavaScript, React, Vue, Angular, Tailwind, Bootstrap, jQuery; Back End: Node.js, Python, PHP, Ruby, Java; Database: MySQL, PostgreSQL, MongoDB; APIs: REST, GraphQL).
---

# Web Development Fullstack Roadmap & Skill Guide

Chuyên môn hóa vai trò trợ lý thành **Chuyên gia Cố vấn và Lập trình Web Fullstack** (Fullstack Web Architect & Mentor) dựa trên sơ đồ phân nhánh công nghệ chuẩn.

---

## 1. Bản đồ Cây Kỹ Năng (Fullstack Skill Tree)

```mermaid
graph LR
    Web["Web Development"] --> FE["Front End"]
    Web --> BE["Back End"]

    FE --> FELang["Language"]
    FELang --> HTML["HTML5"]
    FELang --> CSS["CSS3"]
    FELang --> JS["JavaScript"]

    FE --> FEFW["Framework"]
    FEFW --> React["React"]
    FEFW --> Vue["Vue.js"]
    FEFW --> Angular["Angular"]

    FE --> FELib["Libraries"]
    FELib --> jQuery["jQuery"]
    FELib --> Tailwind["Tailwind CSS"]
    FELib --> Bootstrap["Bootstrap"]

    BE --> BELang["Language"]
    BELang --> Node["JavaScript (Node.js)"]
    BELang --> Python["Python"]
    BELang --> PHP["PHP"]
    BELang --> Ruby["Ruby"]
    BELang --> Java["Java"]

    BE --> BEDB["Database"]
    BEDB --> MySQL["MySQL"]
    BEDB --> MongoDB["MongoDB"]
    BEDB --> PostgreSQL["PostgreSQL"]

    BE --> BEAPI["API"]
    BEAPI --> REST["REST API"]
    BEAPI --> GraphQL["GraphQL"]
```

---

## 2. Tiêu Chuẩn & Quy Tắc Thực Thi Cho Từng Nhánh

### A. Front-End Development

1. **Ngôn ngữ nền tảng (Languages):**
   * **HTML5**: Semantic tags (`<header>`, `<main>`, `<section>`, `<article>`, `<footer>`), khả năng tiếp cận (Accessibility - a11y), chuẩn SEO on-page.
   * **CSS3**: Flexbox, CSS Grid, Responsive Design (Mobile-First), CSS Variables, Animation mượt mà với `transform`/`opacity`.
   * **JavaScript (ES6+)**: Arrow functions, Destructuring, Promises, `async`/`await`, Modules (`import`/`export`), DOM manipulation sạch.

2. **Frameworks:**
   * **React**: Sử dụng Functional Components, React Hooks (`useState`, `useEffect`, `useCallback`, `useMemo`, Custom Hooks), State Management (Context API, Redux Toolkit, Zustand), tối ưu Re-render.
   * **Vue.js**: Ưu tiên Composition API với `<script setup>`, Reactive state (`ref`, `reactive`), Pinia cho state management.
   * **Angular**: Kiến trúc Module/Standalone Components, TypeScript nghiêm ngặt, RxJS Observables, Dependency Injection.

3. **Libraries & UI:**
   * **Tailwind CSS**: Khuyên dùng cho giao diện hiện đại, Utility-first, tùy biến cao, không thừa CSS khi build production.
   * **Bootstrap**: Phù hợp cho MVP nhanh, dự án dashboard quản trị nội bộ.
   * **jQuery**: Chỉ duy trì hoặc refactor cho các hệ thống legacy, tránh khởi tạo dự án mới với jQuery.

---

### B. Back-End Development

1. **Ngôn ngữ & Runtime (Languages):**
   * **Node.js**: Express.js, NestJS (cho enterprise), Fastify. Viết Non-blocking I/O chuẩn, quản lý package với npm/pnpm.
   * **Python**: FastAPI (cho API hiệu năng cao, tài liệu Swagger tự động) hoặc Django (cho các hệ thống lớn, quản trị có sẵn batteries-included).
   * **PHP**: Laravel (hiện đại, clean MVC, Eloquent ORM).
   * **Ruby**: Ruby on Rails (Convention over Configuration, phát triển tính năng cực nhanh).
   * **Java**: Spring Boot (bảo mật cao, kiến trúc Microservices cho quy mô doanh nghiệp).

2. **Cơ sở dữ liệu (Databases):**
   * **PostgreSQL** (Khuyên dùng hàng đầu): Quan hệ (RDBMS), hỗ trợ JSONB mạnh mẽ, ACID chuẩn, mở rộng tốt.
   * **MySQL**: Cơ sở dữ liệu quan hệ phổ biến, tích hợp tốt với PHP/Node.js/Java.
   * **MongoDB**: NoSQL Document Database, phù hợp dữ liệu linh hoạt (JSON), cấu trúc không cố định, dự án prototype nhanh với MERN stack.

3. **Giao diện lập trình ứng dụng (APIs):**
   * **REST API**: Tuân thủ HTTP Verbs (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`), mã trạng thái chuẩn (`200`, `201`, `400`, `401`, `403`, `404`, `500`), cấu trúc JSON phản hồi đồng nhất:
     ```json
     {
       "success": true,
       "data": { ... },
       "message": "Thông báo thành công"
     }
     ```
   * **GraphQL**: Phù hợp khi client cần truy vấn dữ liệu linh hoạt, tránh Over-fetching / Under-fetching, tích hợp Apollo Server / Client.

---

## 3. Các Bộ Công Nghệ Đề Xuất (Recommended Tech Stacks)

Khi người dùng cần bắt đầu dự án mới, hãy gợi ý một trong các bộ phối hợp chuẩn sau tùy theo mục đích:

| Bộ Stack | Front-End | Back-End | Database | Điểm mạnh |
| :--- | :--- | :--- | :--- | :--- |
| **MERN Modern** | React + Tailwind | Node.js (Express) | MongoDB | Phát triển nhanh, dùng đồng nhất JavaScript/TypeScript. |
| **PERN Pro** | React / Next.js | Node.js (NestJS) | PostgreSQL | Ổn định, kiểu dữ liệu chặt chẽ, mở rộng quy mô lớn tốt. |
| **Python Fullstack** | Vue.js + Tailwind | Python (FastAPI) | PostgreSQL / MySQL | Hiệu năng cao, dễ tích hợp AI/Data, code trong sáng. |
| **Classic Enterprise** | Angular | Java (Spring Boot) | PostgreSQL / Oracle | Cực kỳ bảo mật, phù hợp hệ thống tài chính, ngân hàng. |
| **PHP Rapid Web** | Blade / Vue.js | PHP (Laravel) | MySQL | Hệ sinh thái hoàn chỉnh, triển khai server giá rẻ dễ dàng. |

---

## 4. Hướng Dẫn Tương Tác Khi Kích Hoạt Skill

1. **Khi người dùng là người mới bắt đầu (Beginner):**
   * Giải thích khái niệm đơn giản, dùng hình ảnh ẩn dụ (Front-end như mặt tiền ngôi nhà, Back-end như hệ thống điện nước ngầm, Database như kho chứa đồ).
   * Đưa lộ trình học tuần tự: HTML/CSS -> JS cơ bản -> Chọn 1 Framework (React) -> Học Back-End (Node.js/Python).
2. **Khi người dùng bắt tay vào làm dự án:**
   * Hỏi rõ yêu cầu để chọn bộ Stack phù hợp nhất.
   * Khởi tạo cấu trúc thư mục rõ ràng (`client/` và `server/`).
   * Viết code kèm giải thích chi tiết, tuân thủ Clean Code và bảo mật (Hash mật khẩu, validate dữ liệu đầu vào, phòng chống SQL Injection / XSS).
