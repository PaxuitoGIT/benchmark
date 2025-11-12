package com.benchmark.task;

import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.List;

public class ComputationalTask {

    /**
     * Ejecuta una tarea computacionalmente intensiva
     * Combina cálculo de números primos y generación de hashes
     */
    public static void executeTask(int taskId) {
        // Calcular números primos hasta 10000
        List<Integer> primes = calculatePrimes(10000);

        // Generar hash SHA-256 de un string
        generateHash("Task-" + taskId + "-" + primes.size());

        // Operación adicional: multiplicación de matrices pequeñas
        multiplyMatrices(50);
    }

    /**
     * Calcula números primos hasta un límite
     */
    private static List<Integer> calculatePrimes(int limit) {
        List<Integer> primes = new ArrayList<>();
        for (int i = 2; i <= limit; i++) {
            if (isPrime(i)) {
                primes.add(i);
            }
        }
        return primes;
    }

    /**
     * Verifica si un número es primo
     */
    private static boolean isPrime(int n) {
        if (n <= 1) return false;
        if (n <= 3) return true;
        if (n % 2 == 0 || n % 3 == 0) return false;

        for (int i = 5; i * i <= n; i += 6) {
            if (n % i == 0 || n % (i + 2) == 0) {
                return false;
            }
        }
        return true;
    }

    /**
     * Genera un hash SHA-256
     */
    private static String generateHash(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(input.getBytes());
            StringBuilder hexString = new StringBuilder();

            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }

            return hexString.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException(e);
        }
    }

    /**
     * Multiplica dos matrices cuadradas de tamaño size x size
     */
    private static void multiplyMatrices(int size) {
        int[][] matrix1 = new int[size][size];
        int[][] matrix2 = new int[size][size];
        int[][] result = new int[size][size];

        // Inicializar matrices
        for (int i = 0; i < size; i++) {
            for (int j = 0; j < size; j++) {
                matrix1[i][j] = i + j;
                matrix2[i][j] = i - j;
            }
        }

        // Multiplicar
        for (int i = 0; i < size; i++) {
            for (int j = 0; j < size; j++) {
                for (int k = 0; k < size; k++) {
                    result[i][j] += matrix1[i][k] * matrix2[k][j];
                }
            }
        }
    }
}