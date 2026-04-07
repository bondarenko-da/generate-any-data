#!/bin/bash
# Инициализация git репозитория, фиксация изменений и отправка в удаленный репозиторий
git init
git add .
git commit -m "Initial commit: Generate Any DATA app"
git remote add origin https://github.com/bondarenko-da/generate-any-data.git
git branch -M main
git push -u origin main
