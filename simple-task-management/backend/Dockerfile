
# ========================================
# Stage 1: Build Application
# ========================================
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build

WORKDIR /src

# Copy project file
COPY ["backend.csproj", "./"]

# Restore dependencies
RUN dotnet restore "backend.csproj"

# Copy seluruh source code
COPY . .

# Build dan publish aplikasi
RUN dotnet publish "backend.csproj" \
    -c Release \
    -o /app/publish \
    /p:UseAppHost=false


# ========================================
# Stage 2: Runtime Application
# ========================================
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final

WORKDIR /app

# Copy hasil publish dari build stage
COPY --from=build /app/publish .

# Konfigurasi port aplikasi
ENV ASPNETCORE_HTTP_PORTS=8080

EXPOSE 8080

# Jalankan aplikasi
ENTRYPOINT ["dotnet", "backend.dll"]
