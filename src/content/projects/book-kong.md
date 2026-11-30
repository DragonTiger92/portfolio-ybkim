---
title: "Book-Kong"
classification: "부트캠프 공개 팀 프로젝트"
summary: "독서 기록 SPA 팀 리드로 일정과 협업을 조율하고 데이터 사전 로딩·조회 흐름, Storybook 지원 도구, 접근성 도우미를 구현했습니다."
role: "프론트엔드 담당 · 팀 리드"
contribution: "팀 리드, 데이터 사전 조회와 조회 흐름, Storybook 지원 도구, 접근성 도우미"
focus: "컴포넌트 설계, 서버 상태 관리와 팀 단위 작업 조율"
tags:
  - React
  - 기술 공유
  - 문제 해결
  - 팀 리드
stack:
  - React
  - React Router
  - React-helmet-async
  - TailwindCSS
  - Vite
  - PocketBase
  - TanStack Query
  - Storybook
  - Netlify
order: 3
demoAccess: true
links:
  - label: "GitHub 저장소"
    href: "https://github.com/FRONTENDSCHOOL8/Book-Kong"
    showOnCard: true
  - label: "배포 데모"
    href: "https://bookong.netlify.app/"
    showOnCard: true
    isDeploymentDemo: true
---

## 프로젝트 맥락

팀 리드로 구현 범위와 협업 흐름을 조율하면서 사용자가 끊김 없이 독서 기록을 탐색할 수 있도록 데이터
조회 흐름과 UI 검증 보조 도구를 정리한 React SPA 프로젝트입니다.

## 기여 경계

일정을 조율하고 작업을 역할에 따라 분배하였습니다. 기능 레벨에서는 서버 상태 사전 조회 기능과 조회
흐름, Storybook 지원 도구와 접근성 도우미 등을 구현하였습니다.

## 구현 접근

사용자가 다음 화면을 기다리는 시간을 줄이도록 필요한 데이터를 미리 조회하고, 반복되는 UI 검증을
지원하는 Storybook 도구와 접근성 도우미를 정리했습니다. 컴포넌트는 재사용 횟수보다 책임과 변경 이유를
기준으로 나누었습니다.

## 결과

공개 저장소와 배포 데모에서 팀의 독서 기록 흐름과 구현 결과를 확인할 수 있습니다. 이 경험은 데이터
흐름, 컴포넌트 경계, 팀 단위 제품 전달을 함께 판단하는 기반이 되었습니다.
