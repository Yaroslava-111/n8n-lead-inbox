# Четыре самостоятельных запроса для PowerShell

Каждый блок можно выполнить отдельно: предварительная настройка переменных и запуск `.ps1` не нужны. В n8n уже должны быть настроены соответствующие workflow.

## Лендинг — рабочий URL

Основной workflow должен быть опубликован/активен. Результат смотрите в сохранённом выполнении.

```powershell
$body = @{
    name  = "Анна Лебедева"
    phone = "+79990000101"
    email = "anna@example.com"
} | ConvertTo-Json

Invoke-RestMethod `
    -Uri "http://localhost:5678/webhook/landing-form" `
    -Method Post `
    -ContentType "application/json; charset=utf-8" `
    -Body ([System.Text.Encoding]::UTF8.GetBytes($body))
```

## Квиз — рабочий URL

```powershell
$body = @{
    q1_name  = "Михаил Орлов"
    q1_phone = "+79990000102"
    q3_email = "mikhail@example.com"
} | ConvertTo-Json

Invoke-RestMethod `
    -Uri "http://localhost:5678/webhook/quiz-form" `
    -Method Post `
    -ContentType "application/json; charset=utf-8" `
    -Body ([System.Text.Encoding]::UTF8.GetBytes($body))
```

## Лендинг — тестовый URL

Сначала нажмите Listen for test event в Webhook лендинга. Для следующего тестового вызова снова включите прослушивание.

```powershell
$body = @{
    name  = "Анна Лебедева"
    phone = "+79990000101"
    email = "anna@example.com"
} | ConvertTo-Json

Invoke-RestMethod `
    -Uri "http://localhost:5678/webhook-test/landing-form" `
    -Method Post `
    -ContentType "application/json; charset=utf-8" `
    -Body ([System.Text.Encoding]::UTF8.GetBytes($body))
```

## Квиз — тестовый URL

Сначала включите прослушивание Webhook квиза.

```powershell
$body = @{
    q1_name  = "Михаил Орлов"
    q1_phone = "+79990000102"
    q3_email = "mikhail@example.com"
} | ConvertTo-Json

Invoke-RestMethod `
    -Uri "http://localhost:5678/webhook-test/quiz-form" `
    -Method Post `
    -ContentType "application/json; charset=utf-8" `
    -Body ([System.Text.Encoding]::UTF8.GetBytes($body))
```

## Повтор и новый лид

Рабочий и тестовый URL могут использовать одну таблицу. Повторный запуск с тем же телефоном в течение 15 минут должен остановиться как дубль. Для новой заявки измените телефон; нормализованный ключ рассчитает workflow.

При Respond Immediately сообщение `Workflow was started` означает, что запрос принят. Оно не подтверждает сохранение или доставку Telegram-сообщения.
